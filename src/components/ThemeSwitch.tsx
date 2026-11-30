import { THEMES, type ThemeKey } from '../lib/theme';

interface Props {
  value: ThemeKey;
  onChange: (key: ThemeKey) => void;
}

export default function ThemeSwitch({ value, onChange }: Props) {
  return (
    <div className="theme-switch" role="group" aria-label="配色主题">
      {THEMES.map((t) => (
        <button
          key={t.key}
          type="button"
          className={`theme-dot ${value === t.key ? 'active' : ''}`}
          style={{ ['--dot' as string]: t.swatch }}
          title={t.label}
          aria-label={t.label}
          aria-pressed={value === t.key}
          onClick={() => onChange(t.key)}
        />
      ))}
    </div>
  );
}
