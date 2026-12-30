'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /user/finance/recharge/[orderId] — 在线充值（'use client' + HeroUI + React Query）
// 对齐 extract/Self/Order/Recharge：充值页 + 订单详情
// API：order/recharge（订单充值）+ order/detail（订单详情，逐字对齐 extract）
// 说明：动态路由 [orderId] 取 useParams，对齐 react-router 的 recharge/:orderId
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Card, CardContent, Button, Alert, Spinner } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { toast } from '@heroui/react';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import HttpPost from '@/lib/request';

export default function FinanceRechargePage() { useI18nTick();
  var { orderId } = useParams();
  var router = useRouter();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var [amount, setAmount] = useState('');
  var [paying, setPaying] = useState(false);

  // 订单详情（对齐 v1 Recharge → system/order/detail，参数 orderId）
  var detailQuery = useQuery({
    queryKey: ['orderDetail', orderId],
    enabled: !!orderId,
    queryFn: function () {
      return HttpPost('system/order/detail', { orderId: orderId });
    },
  });

  var detail = (detailQuery.data && detailQuery.data.data) || null;

  // 支付方式列表（对齐 v1 GetPayment → system/payment/method）
  var paymentsQuery = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: function () {
      return HttpPost('system/payment/method', {});
    },
  });
  var payments = (paymentsQuery.data && paymentsQuery.data.data) || [];
  var [paymentId, setPaymentId] = useState('');

  // 提交充值（对齐 v1 Handle → system/order/cart/recharge，参数 orderId + payment）
  var rechargeMutation = useMutation({
    mutationFn: function (payload) {
      return HttpPost('system/order/cart/recharge', payload);
    },
    onSuccess: function (res) {
      setPaying(false);
      var inner = res && res.data && res.data.data;
      if (res && res.data && res.data.code === 200 && inner && inner.code === 200) {
        toast(t('充值提交成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['orderDetail'] });
      } else {
        toast((inner && inner.msg) || (res && res.data && res.data.msg) || t('充值失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      setPaying(false);
      toast((err && err.message) || t('充值失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var submitRecharge = function () {
    var amt = Number(amount);
    if (!amount || isNaN(amt) || amt <= 0) {
      toast(t('请输入有效金额'), { variant: 'error' });
      return;
    }
    confirm.open({
      open: true,
      title: t('确认充值'),
      content: t('确认充值 ') + amt + t(' 元？'),
      onOk: function () {
        var payId = paymentId || (payments[0] && (payments[0].id || payments[0].Id));
        if (!payId) {
          toast(t('请选择支付方式'), { variant: 'warning' });
          return;
        }
        setPaying(true);
        rechargeMutation.mutate({ orderId: orderId, payment: Number(payId) || payId });
      },
      onCancel: confirm.close,
    });
  };

  return (
    <div>
      <PageHeader
        title={t("在线充值")}
        subTitle={orderId ? t('订单号 ') + orderId : t('请选择订单')}
        onBack={function () {
          // 返回消费记录页（对齐 extract recharge → invoice 导航）
          router.push('/user/finance/invoice');
        }}
      />

      {detailQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>
      ) : (
        <div style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
          {/* 订单信息 */}
          <Card>
            <CardContent>
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>{t("订单信息")}</h3>
              {detail ? (
                <div style={{ display: 'grid', gap: 8, fontSize: 14, color: 'var(--text-secondary, #525252)' }}>
                  <Row label={t("订单号")} value={detail.orderId || orderId} />
                  <Row label={t("交易流水")} value={detail.transaction ? (detail.transaction.id || '-') : t('尚未结算')} />
                  <Row label={t("订单交付")} value={detail.fulfill ? t('已交付') : t('未交付')} />
                  <Row label={t("下单时间")} value={detail.create_at ? new Date(detail.create_at).toLocaleString() : '-'} />
                </div>
              ) : (
                <p style={{ margin: 0, color: 'var(--text-tertiary, #737373)' }}>{t("暂无订单信息")}</p>
              )}
            </CardContent>
          </Card>

          {/* 充值表单 */}
          <Card>
            <CardContent>
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>{t("充值")}</h3>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  {t("支付方式")}
                </label>
                <select
                  value={paymentId || (payments[0] ? String(payments[0].id || payments[0].Id) : '')}
                  onChange={function (e) { setPaymentId(e.target.value); }}
                  style={{
                    width: '100%',
                    height: 36,
                    padding: '0 10px',
                    borderRadius: 8,
                    border: '1px solid var(--field-border)',
                    background: 'var(--field-background)',
                    color: 'var(--field-foreground)',
                    fontSize: 13,
                  }}
                >
                  {payments.length === 0 && <option value="">{t("暂无可用支付方式")}</option>}
                  {payments.map(function (p) {
                    var v = String(p.id || p.Id);
                    return <option key={v} value={v}>{p.name || p.Name || (t('支付方式 ') + v)}</option>;
                  })}
                </select>
              </div>
              <Input
                label={t("充值金额（元）")}
                placeholder={t("请输入充值金额")}
                value={amount}
                onValueChange={setAmount}
                maxLength={10}
              />
              <Button
                color="primary"
                variant="solid"
                fullWidth
                isDisabled={paying}
                isPending={paying}
                style={{ marginTop: 16 }}
                onPress={submitRecharge}
              >
                {t("提交充值")}
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={confirm.state ? confirm.state.open : false}
        title={confirm.state ? confirm.state.title : ''}
        content={confirm.state ? confirm.state.content : ''}
        onOk={confirm.state ? confirm.state.onOk : null}
        onCancel={confirm.state ? confirm.state.onCancel : confirm.close}
        loading={rechargeMutation.isPending}
      />
    </div>
  );
}

function Row({ label, value }) { useI18nTick();
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ color: 'var(--text-tertiary, #737373)' }}>{label}</span>
      <span style={{ color: 'var(--text-primary, #171717)' }}>{value}</span>
    </div>
  );
}
