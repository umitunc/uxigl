# PasswordInput

**TR:** `Input` bileşeni üzerine kurulu, `FormControlContract<string>` kontratını uygulayan; göster/gizle düğmesi, varsayılan anahtar ikonu ve isteğe bağlı 4 çubuklu şifre gücü göstergesi sunan şifre giriş bileşeni. `Password` takma adıyla da dışa aktarılır.  
**EN:** Password field built on top of `Input` and implementing `FormControlContract<string>`, with reveal toggle, default key icon, and optional 4-bar strength meter. Also exported under the `Password` alias.

```tsx
import { PasswordInput, Password, evaluatePasswordStrength } from 'truncgil-uxigl';
```

## Kullanım / Usage

```tsx
import { useState } from 'react';
import { PasswordInput } from 'truncgil-uxigl';

export function PasswordExample() {
  const [password, setPassword] = useState('');

  return (
    <PasswordInput
      label="Şifre / Password"
      value={password}
      onChange={setPassword}
      placeholder="••••••••••"
      showStrength
      helperText="En az 10 karakter, büyük/küçük harf, rakam ve sembol kullanın."
    />
  );
}
```

## Props

`InputProps` içindeki `type` ve `revealablePassword` dışındaki tüm özellikleri miras alır / Inherits all `InputProps` except `type` and `revealablePassword`:

| Prop | Type | Default | TR / EN Açıklama / Description |
| :--- | :--- | :--- | :--- |
| `revealable` | `boolean` | `true` | Şifre göster/gizle düğmesini etkinleştirir / Enables the password visibility toggle button |
| `showStrength` | `boolean` | `false` | Altında 4 çubuklu şifre gücü göstergesini gösterir / Renders the 4-bar strength meter below the field |
| `strengthLabels` | `readonly [string, string, string, string]` | `['Weak', 'Fair', 'Good', 'Strong']` | 1–4 arası güç düzeyleri için yerelleştirilebilir etiketler / Localized labels for strength scores 1–4 |
| `leadingIcon` | `ReactNode` | `<KeyRound size={15} />` | Varsayılan sol ikon slotu / Default leading icon slot |
| `validationState` | `'default' \| 'success' \| 'warning' \| 'error'` | `'default'` | Anlamsal doğrulama durumu (`Input` üzerinden) / Semantic validation state (forwarded to `Input`) |
| `errorText` / `warningText` / `successText` | `string` | `undefined` | Doğrulama geri bildirim mesajları / Validation feedback messages |

## Erişilebilirlik & Notlar / Accessibility & Notes

- **TR / EN:** `showStrength` açıkken gösterge `role="meter"`, `aria-valuemin={0}`, `aria-valuemax={4}`, `aria-valuenow={score}` ve dinamik `aria-label` ile sunulur / When `showStrength` is enabled, the meter exposes `role="meter"`, `aria-valuemin={0}`, `aria-valuemax={4}`, `aria-valuenow={score}`, and a dynamic `aria-label`.
- **TR / EN:** `evaluatePasswordStrength(value)` saf yardımcı fonksiyonu boş dize için `0`, dolu değerler için `1..4` döndürür / The pure `evaluatePasswordStrength(value)` helper returns `0` for empty input and `1..4` for non-empty values.
- **TR / EN:** Güç çubukları `--uxu-danger`, `--uxu-warning`, `--uxu-info` ve `--uxu-success` token'larını kullanarak Açık/Koyu tema uyumunu korur / Strength bars use `--uxu-danger`, `--uxu-warning`, `--uxu-info`, and `--uxu-success` tokens for Light/Dark compatibility.
