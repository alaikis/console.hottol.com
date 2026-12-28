'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/sms/send — 短信推送测试（'use client' + HeroUI + React Query）
// 对齐 v1 SendSMSMessage：手机归属地 + 签名ID + 模板ID + 收信手机 + 参数值 → 发送测试短信
// API：GWAPI.getCountries（国家/区号）+ apis.sendMmsMessage（merchant/smssend）
import { useState } from 'react';
import { useQuery, useMutation } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { Input, TextArea, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';
import { GWAPI } from '@/lib/request';

export default function SmsSendPage() { useI18nTick();

  var [form, setForm] = useState({ itac: '', sign_id: '', template_id: '', mobile: '', args: '' });

  // 国家列表（对齐 v1 getCountriesAvaiable → GWAPI.getCountries）
  var countriesQuery = useQuery({
    queryKey: ['countries'],
    queryFn: function () {
      return GWAPI.getCountries({});
    },
  });
  var countries = (countriesQuery.data && countriesQuery.data.data) || [];

  // 提交测试短信（对齐 v1 → apis.sendMmsMessage，args 解析 key:value 或纯值）
  var sendMutation = useMutation({
    mutationFn: function (payload) {
      var args = payload.args.split('\n').filter(function (s) { return s.trim() !== ''; });
      if (args[0] && args[0].indexOf(':') !== -1) {
        var obj = {};
        args.forEach(function (elem) {
          var kv = elem.split(':');
          obj[kv[0]] = kv[1];
        });
        payload.args = obj;
      } else {
        payload.args = args;
      }
      return apis.sendMmsMessage(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('成功发送测试短信，请通过手机查询发送是否成功！'), { variant: 'success' });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('发送失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('发送失败'), { variant: 'error' });
    },
  });

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  return (
    <div>
      <PageHeader
        title={t("短信推送测试")}
        subTitle={t("在线测试短信推送信息")}
      />
      <div
        style={{
          width: 760,
          margin: '14px auto',
          borderRadius: 'var(--radius, 8px)',
          border: '1px solid var(--border, #e8e8e8)',
          padding: 'var(--space-lg, 24px)',
          background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <SelectRoot
            label={t("手机归属地")}
            placeholder={t("请选择手机归属地")}
            selectedKey={form.itac || null}
            onSelectionChange={function (s) { setField('itac', s === 'all' ? '' : s); }}
            isDisabled={countriesQuery.isLoading}
          >
            <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
            <SelectPopover><ListBox aria-label={t("选项")}>
              {countries.map(function (c) {
                return <ListBox.Item key={c.itac} id={String(c.itac)}>{(c.ShowName || c.name || '') + ' (+' + c.itac + ')'}<ListBox.ItemIndicator /></ListBox.Item>;
              })}
            </ListBox></SelectPopover>
          </SelectRoot>
          <Input
            label={t("签名ID")}
            placeholder={t("请输入签名ID")}
            value={form.sign_id}
            onValueChange={function (v) { setField('sign_id', v); }}
          />
          <Input
            label={t("模板ID")}
            placeholder={t("请输入模板ID")}
            value={form.template_id}
            onValueChange={function (v) { setField('template_id', v); }}
          />
          <Input
            label={t("收信手机")}
            placeholder={t("请输入收信手机")}
            value={form.mobile}
            onValueChange={function (v) { setField('mobile', v); }}
          />
          <TextArea
            label={t("参数值")}
            placeholder={t("一行一个参数值，出现顺序需与模板中相应的值对应。若为数字参数即直接填入值即可，若为字符参数则以'key:value'为参考样式")}
            value={form.args}
            onValueChange={function (v) { setField('args', v); }}
            rows={10}
          />
          {countriesQuery.isLoading && <Spinner size="sm" />}
          {countriesQuery.isError && <Alert color="danger" variant="soft">{t("国家列表加载失败")}</Alert>}
          <Button
            variant="solid"
            isPending={sendMutation.isPending}
            onPress={function () {
              if (!form.itac) { toast(t('请选择手机归属地'), { variant: 'warning' }); return; }
              if (!form.sign_id) { toast(t('请输入签名ID'), { variant: 'warning' }); return; }
              if (!form.template_id) { toast(t('请输入模板ID'), { variant: 'warning' }); return; }
              if (!form.mobile) { toast(t('请输入收信手机'), { variant: 'warning' }); return; }
              if (!form.args) { toast(t('请输入参数值'), { variant: 'warning' }); return; }
              sendMutation.mutate(form);
            }}
          >
            {t("发送测试短信")}
          </Button>
        </div>
      </div>
    </div>
  );
}
