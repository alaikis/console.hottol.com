'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// FormControls — HeroUI v3 表单控件兼容包装（页面按 HeroUI v2 风格 API 编写）
// 提供 Input / TextArea / NumberField / RadioGroup / Checkbox / Select* 兼容层：
// - 支持 label、onValueChange、description、isDisabled 等旧 props
// - Select 选项已由页面改用 HeroUI v3 ListBox；这里补 label 与宽度包装
import { useId } from 'react';
import {
  RadioGroup as HeroRadioGroup,
  SelectRoot as HeroSelectRoot,
  SelectTrigger,
  SelectValue,
  SelectPopover,
} from '@heroui/react';

function fieldLabelStyle() {
  return { fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 };
}

function fieldInputStyle() {
  return {
    width: '100%',
    height: 36,
    padding: '0 10px',
    borderRadius: 'var(--field-radius, 8px)',
    border: '1px solid var(--field-border)',
    background: 'var(--field-background)',
    color: 'var(--field-foreground)',
    fontSize: 13,
    outline: 'none',
    boxSizing: 'border-box',
  };
}

function cleanRest(rest, extra) {
  var out = {};
  Object.keys(rest || {}).forEach(function (k) {
    if (extra && extra.indexOf(k) !== -1) return;
    if (/^(is[A-Z]|labelPlacement$|variant$|color$|radius$|size$|fullWidth$|required$)/.test(k)) return;
    out[k] = rest[k];
  });
  return out;
}

export function Input({
  label,
  description,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  onChange,
  isDisabled,
  disabled,
  isRequired,
  required,
  isReadOnly,
  readOnly,
  type = 'text',
  style,
  className,
  endContent,
  startContent,
  onClear,
  ...rest
}) { useI18nTick();
  var autoId = useId();
  var id = rest.id || autoId;
  var dis = !!(isDisabled || disabled);
  var ro = !!(isReadOnly || readOnly);
  var req = !!(isRequired || required);
  var props = cleanRest(rest, ['id']);
  var text = value === undefined || value === null ? '' : value;
  var inputEl = (
    <input
      id={id}
      type={type}
      value={text}
      defaultValue={defaultValue}
      placeholder={placeholder}
      disabled={dis}
      readOnly={ro}
      required={req}
      onChange={function (e) {
        if (onValueChange) onValueChange(e.target.value);
        if (onChange) onChange(e);
      }}
      {...props}
      style={Object.assign(
        fieldInputStyle(),
        (endContent || startContent) ? { flex: 1, minWidth: 0, width: 'auto' } : {},
        dis ? { opacity: 0.6, cursor: 'not-allowed' } : {}
      )}
    />
  );
  var body = endContent || startContent || onClear ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      {startContent}
      {inputEl}
      {onClear && text ? (
        <button
          type="button"
          aria-label={t("清空")}
          onClick={function () { if (onValueChange) onValueChange(''); onClear(); }}
          style={{
            width: 24,
            height: 24,
            border: 'none',
            borderRadius: 6,
            background: 'transparent',
            color: 'var(--text-tertiary)',
            cursor: 'pointer',
          }}
        >
          ×
        </button>
      ) : null}
      {endContent}
    </div>
  ) : inputEl;
  return (
    <div
      className={className}
      style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }, style || {})}
    >
      {label && <label htmlFor={id} style={fieldLabelStyle()}>{label}</label>}
      {body}
      {description && <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{description}</span>}
    </div>
  );
}

export function TextArea({
  label,
  description,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  onChange,
  isDisabled,
  disabled,
  isRequired,
  required,
  isReadOnly,
  readOnly,
  rows = 3,
  style,
  className,
  ...rest
}) { useI18nTick();
  var autoId = useId();
  var id = rest.id || autoId;
  var dis = !!(isDisabled || disabled);
  var ro = !!(isReadOnly || readOnly);
  var req = !!(isRequired || required);
  var props = cleanRest(rest, ['id']);
  var text = value === undefined || value === null ? '' : value;
  return (
    <div
      className={className}
      style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }, style || {})}
    >
      {label && <label htmlFor={id} style={fieldLabelStyle()}>{label}</label>}
      <textarea
        id={id}
        rows={rows}
        value={text}
        defaultValue={defaultValue}
        placeholder={placeholder}
        disabled={dis}
        readOnly={ro}
        required={req}
        onChange={function (e) {
          if (onValueChange) onValueChange(e.target.value);
          if (onChange) onChange(e);
        }}
        {...props}
        style={Object.assign(fieldInputStyle(), { height: 'auto', minHeight: 76, padding: '8px 10px', lineHeight: 1.5, resize: 'vertical' })}
      />
      {description && <span style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{description}</span>}
    </div>
  );
}

export function NumberField({
  label,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  onChange,
  isDisabled,
  disabled,
  isRequired,
  required,
  style,
  className,
  ...rest
}) { useI18nTick();
  var autoId = useId();
  var id = rest.id || autoId;
  var dis = !!(isDisabled || disabled);
  var props = cleanRest(rest, ['id']);
  return (
    <div
      className={className}
      style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }, style || {})}
    >
      {label && <label htmlFor={id} style={fieldLabelStyle()}>{label}</label>}
      <input
        id={id}
        type="number"
        value={value === undefined || value === null ? '' : value}
        defaultValue={defaultValue}
        placeholder={placeholder}
        disabled={dis}
        required={!!(isRequired || required)}
        onChange={function (e) {
          var raw = e.target.value;
          var num = raw === '' ? '' : Number(raw);
          if (onValueChange) onValueChange(num);
          if (onChange) onChange(e);
        }}
        {...props}
        style={Object.assign(fieldInputStyle(), dis ? { opacity: 0.6, cursor: 'not-allowed' } : {})}
      />
    </div>
  );
}

export function RadioGroup({
  value,
  onValueChange,
  onChange,
  children,
  label,
  style,
  className,
  ...rest
}) { useI18nTick();
  var props = cleanRest(rest, []);
  return (
    <div
      className={className}
      style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }, style || {})}
    >
      {label && <span style={fieldLabelStyle()}>{label}</span>}
      <HeroRadioGroup
        value={value}
        aria-label={props['aria-label'] || label || t('选项')}
        onChange={function (v) {
          if (onChange) onChange(v);
          if (onValueChange) onValueChange(v);
        }}
        style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}
        {...props}
      >
        {children}
      </HeroRadioGroup>
    </div>
  );
}

export function Checkbox({
  isSelected,
  checked,
  defaultSelected,
  onValueChange,
  onChange,
  children,
  isDisabled,
  disabled,
  style,
  className,
  ...rest
}) { useI18nTick();
  var selected = isSelected !== undefined ? isSelected : checked;
  var dis = !!(isDisabled || disabled);
  var props = cleanRest(rest, []);
  return (
    <label
      className={className}
      style={Object.assign(
        { display: 'inline-flex', alignItems: 'center', gap: 8, cursor: dis ? 'not-allowed' : 'pointer', fontSize: 13, color: 'var(--text-secondary)' },
        style || {}
      )}
    >
      <input
        type="checkbox"
        checked={!!selected}
        defaultChecked={defaultSelected}
        disabled={dis}
        onChange={function (e) {
          if (onChange) onChange(e);
          if (onValueChange) onValueChange(e.target.checked);
        }}
        {...props}
        style={{ width: 14, height: 14, accentColor: 'var(--accent)' }}
      />
      {children && <span>{children}</span>}
    </label>
  );
}

export function SelectRoot({ label, children, style, className, ...rest }) { useI18nTick();
  var props = cleanRest(rest, []);
  return (
    <div
      className={className}
      style={Object.assign({ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 0 }, style || {})}
    >
      {label && <span style={fieldLabelStyle()}>{label}</span>}
      <HeroSelectRoot
        aria-label={props['aria-label'] || label || t('选项')}
        {...props}
        style={Object.assign({ width: '100%' }, props.style || {})}
      >
        {children}
      </HeroSelectRoot>
    </div>
  );
}

export { SelectTrigger, SelectValue, SelectPopover };
