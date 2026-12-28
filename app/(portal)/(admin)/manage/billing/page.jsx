'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/billing — 计费管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 BillingList：资源单价配置 + 租户余额查询（/admin/billing/price/* / /admin/billing/balance/list）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, Tabs } from '@heroui/react';
import { Input, NumberField } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import {
  getBillingPriceList, updateBillingPrice, getBillingBalanceList,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageBillingPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [activeTab, setActiveTab] = useState('price');

  // 单价列表（对齐 v1 GetPriceTable → /admin/billing/price/list）
  var priceQuery = useQuery({
    queryKey: ['billingPrices'],
    queryFn: function () {
      return getBillingPriceList({ pageNumber: 1, pageSize: 100 });
    },
    enabled: hasCred,
    retry: false,
  });
  var prices = (priceQuery.data && priceQuery.data.data && priceQuery.data.data.data) || [];

  // 余额列表（对齐 v1 GetBalanceTable → /admin/billing/balance/list）
  var balanceQuery = useQuery({
    queryKey: ['billingBalances'],
    queryFn: function () {
      return getBillingBalanceList({ pageNumber: 1, pageSize: 100 });
    },
    enabled: hasCred,
    retry: false,
  });
  var balances = (balanceQuery.data && balanceQuery.data.data && balanceQuery.data.data.data) || [];

  // 更新单价（对齐 v1 handlePriceUpdate → /admin/billing/price/update）
  var priceMutation = useMutation({
    mutationFn: function (vars) {
      return updateBillingPrice({ id: vars.record.id, unit_price: vars.newPrice });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('更新成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['billingPrices'] });
      } else {
        toast((res.data && res.data.msg) || t('更新失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('更新失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var priceColumns = [
    { key: 'id', title: 'ID' },
    { key: 'resource', title: t('资源类型') },
    { key: 'unit_price', title: t('单价') },
    { key: 'currency', title: t('币种') },
    { key: 'updated_at', title: t('更新时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <Button size="sm" variant="light" onPress={function () {
            confirm.open({
              open: true,
              title: t('更新单价：') + (row.resource || row.id),
              content: t('当前单价：') + row.unit_price + t('，输入新单价后确认更新。'),
              danger: false,
              onOk: function () { priceMutation.mutate({ record: row, newPrice: parseFloat(row.unit_price) || 0 }); },
              onCancel: confirm.close,
              loading: priceMutation.isPending,
            });
          }}>{t("更新单价")}</Button>
        );
      } },
  ];

  var balanceColumns = [
    { key: 'id', title: 'ID' },
    { key: 'tenant_id', title: t('租户ID') },
    { key: 'tenant_name', title: t('租户名称') },
    { key: 'balance', title: t('余额') },
    { key: 'currency', title: t('币种') },
    { key: 'updated_at', title: t('更新时间'), render: function (v) { return fmtTime(v) } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("计费管理")} subTitle={t("计费管理 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  var loading = priceQuery.isLoading || balanceQuery.isLoading;

  return (
    <div>
      <PageHeader
        title={t("计费管理")}
        subTitle={t("资源单价配置 + 租户余额查询（调用 /admin/billing/price/list）")}
      />

      <div style={{ marginTop: 16 }}>
        <Tabs selectedKey={activeTab} onSelectionChange={function (k) { setActiveTab(k); }}>
          <Tabs.ListContainer>
            <Tabs.List aria-label={t("计费管理标签")}>
              <Tabs.Tab id="price">
                {t("资源单价")}
                <Tabs.Indicator />
              </Tabs.Tab>
              <Tabs.Tab id="balance">
                {t("租户余额")}
                <Tabs.Indicator />
              </Tabs.Tab>
            </Tabs.List>
          </Tabs.ListContainer>
          <Tabs.Panel id="price" className="pt-4">
            {priceQuery.isError ? (
              <Alert color="danger" variant="soft">{(priceQuery.error && priceQuery.error.message) || t('加载失败')}</Alert>
            ) : (
              <DataGrid dataSource={prices} columns={priceColumns} loading={priceQuery.isFetching} pagination={false} />
            )}
          </Tabs.Panel>
          <Tabs.Panel id="balance" className="pt-4">
            {balanceQuery.isError ? (
              <Alert color="danger" variant="soft">{(balanceQuery.error && balanceQuery.error.message) || t('加载失败')}</Alert>
            ) : (
              <DataGrid dataSource={balances} columns={balanceColumns} loading={balanceQuery.isFetching} pagination={false} />
            )}
          </Tabs.Panel>
        </Tabs>
      </div>

      <ConfirmDialog
        open={confirm.state ? confirm.state.open : false}
        title={confirm.state ? confirm.state.title : ''}
        content={confirm.state ? confirm.state.content : ''}
        danger={confirm.state ? confirm.state.danger : false}
        loading={confirm.state ? confirm.state.loading : false}
        onOk={confirm.state ? confirm.state.onOk : null}
        onCancel={confirm.state ? confirm.state.onCancel : confirm.close}
      />
    </div>
  );
}
