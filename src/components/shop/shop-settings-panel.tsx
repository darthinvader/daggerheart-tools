import { Store } from 'lucide-react';
import { useCallback, useState } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import type { Campaign, ShopSettings } from '@/lib/schemas/campaign';

import { ItemOverridesCard } from './shop-settings-panel-parts';

function getMultiplierLabel(value: number): string {
  if (value === 1) return 'Normal prices';
  return value > 1 ? 'More expensive' : 'Cheaper';
}

interface ShopEnableCardProps {
  shopEnabled: boolean;
  onToggle: (enabled: boolean) => void;
}

function ShopEnableCard({ shopEnabled, onToggle }: ShopEnableCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-amber-500" />
            <CardTitle className="text-lg">Shop</CardTitle>
          </div>
          <Switch
            id="shop-toggle"
            checked={shopEnabled}
            onCheckedChange={onToggle}
          />
        </div>
        <CardDescription>
          Enable a shop for players in this campaign. Players can browse and
          purchase items using their gold.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}

interface PricingConfigCardProps {
  multiplier: string;
  onMultiplierChange: (raw: string) => void;
  onMultiplierBlur: () => void;
  showCoins: boolean;
  onShowCoinsChange: (showCoins: boolean) => void;
}

function PricingConfigCard({
  multiplier,
  onMultiplierChange,
  onMultiplierBlur,
  showCoins,
  onShowCoinsChange,
}: PricingConfigCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Pricing Configuration</CardTitle>
        <CardDescription>
          Set global pricing rules that apply to all items in the shop.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="price-multiplier" className="text-sm font-medium">
            Global Price Multiplier
          </Label>
          <div className="flex items-center gap-3">
            <Input
              id="price-multiplier"
              type="number"
              min="0"
              step="0.1"
              value={multiplier}
              onChange={e => onMultiplierChange(e.target.value)}
              onBlur={onMultiplierBlur}
              className="w-28"
            />
            <span className="text-muted-foreground text-sm">
              × {getMultiplierLabel(Number.parseFloat(multiplier))}
            </span>
          </div>
          <p className="text-muted-foreground text-xs">
            Applied to all items. Individual overrides below take precedence.
          </p>
        </div>

        <Separator />

        {/* Show coins toggle */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Label className="text-sm font-medium">Show Coins</Label>
            <p className="text-muted-foreground text-xs">
              Display the coins denomination (1/10 of a handful) for characters
              in this campaign.
            </p>
          </div>
          <Switch checked={showCoins} onCheckedChange={onShowCoinsChange} />
        </div>
      </CardContent>
    </Card>
  );
}

interface ShopSettingsPanelProps {
  shopEnabled: boolean;
  shopSettings: ShopSettings | undefined;
  onUpdate: (
    updates: Partial<Pick<Campaign, 'shopEnabled' | 'shopSettings'>>
  ) => void;
}

export function ShopSettingsPanel({
  shopEnabled,
  shopSettings,
  onUpdate,
}: ShopSettingsPanelProps) {
  const settings = shopSettings ?? {
    priceMultiplier: 1,
    categoryMultipliers: {},
    itemPriceOverrides: {},
    showCoins: false,
  };

  const [multiplier, setMultiplier] = useState(
    String(settings.priceMultiplier)
  );

  const handleToggle = useCallback(
    (enabled: boolean) => {
      onUpdate({ shopEnabled: enabled });
    },
    [onUpdate]
  );

  const handleMultiplierChange = useCallback(
    (raw: string) => {
      setMultiplier(raw);
      // Fire onUpdate immediately so changes save on every keystroke
      const value = Number.parseFloat(raw);
      if (!Number.isNaN(value) && value >= 0) {
        onUpdate({
          shopSettings: { ...settings, priceMultiplier: value },
        });
      }
    },
    [settings, onUpdate]
  );

  const handleMultiplierBlur = useCallback(() => {
    // Snap display to canonical value if invalid
    const value = Number.parseFloat(multiplier);
    if (Number.isNaN(value) || value < 0) {
      setMultiplier(String(settings.priceMultiplier));
    }
  }, [multiplier, settings]);

  const handleShowCoinsChange = useCallback(
    (showCoins: boolean) => {
      onUpdate({
        shopSettings: { ...settings, showCoins },
      });
    },
    [settings, onUpdate]
  );

  return (
    <div className="space-y-6">
      <ShopEnableCard shopEnabled={shopEnabled} onToggle={handleToggle} />

      {shopEnabled && (
        <>
          <PricingConfigCard
            multiplier={multiplier}
            onMultiplierChange={handleMultiplierChange}
            onMultiplierBlur={handleMultiplierBlur}
            showCoins={settings.showCoins ?? false}
            onShowCoinsChange={handleShowCoinsChange}
          />

          <ItemOverridesCard settings={settings} onUpdate={onUpdate} />
        </>
      )}
    </div>
  );
}
