'use client';

// /user/finance/recharge/[orderId] — 在线充值（'use client' + HeroUI + React Query）
// 对齐 extract/Self/Order/Recharge：充值页 + 订单详情
// API：order/recharge（订单充值）+ order/detail（订单详情，逐字对齐 extract）
// 说明：动态路由 [orderId] 取 useParams，对齐 react-router 的 recharge/:orderId
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, Button, Input, Alert, Spinner } from '@heroui/react';
import { useToast } from '@heroui/react';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import HttpPost from '@/lib/request';

export default function FinanceRechargePage() {
  var { orderId } = useParams();
  var queryClient = useQueryClient();
  var toast = useToast();
  var confirm = useConfirm();
  var [amount, setAmount] = useState('');
  var [paying, setPaying] = useState(false);

  // 订单详情（对齐 extract Recharge 取 orderId 拉详情）
  var detailQuery = useQuery({
    queryKey: ['orderDetail', orderId],
    enabled: !!orderId,
    queryFn: function () {
      return HttpPost('order/detail', { order_id: orderId });
    },
  });

  var detail = (detailQuery.data && detailQuery.data.data && detailQuery.data.data.data) || null;

  // 提交充值（对齐 extract Recharge submit → order/recharge）
  var rechargeMutation = useMutation({
    mutationFn: function (payload) {
      return HttpPost('order/recharge', payload);
    },
    onSuccess: function (res) {
      setPaying(false);
      if (res.data && res.data.code === 200) {
        toast({ title: '充值提交成功', type: 'success' });
        queryClient.invalidateQueries({ queryKey: ['orderDetail'] });
      } else {
        toast({ title: (res.data && res.data.msg) || '充值失败', type: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      setPaying(false);
      toast({ title: (err && err.message) || '充值失败', type: 'error' });
      confirm.close();
    },
  });

  var submitRecharge = function () {
    var amt = Number(amount);
    if (!amount || isNaN(amt) || amt <= 0) {
      toast({ title: '请输入有效金额', type: 'error' });
      return;
    }
    confirm.open({
      open: true,
      title: '确认充值',
      content: '确认充值 ' + amt + ' 元？',
      onOk: function () {
        setPaying(true);
        rechargeMutation.mutate({ order_id: orderId, amount: amt });
      },
      onCancel: confirm.close,
    });
  };

  return (
    <div>
      <PageHeader
        title="在线充值"
        subTitle={orderId ? '订单号 ' + orderId : '请选择订单'}
        onBack={function () {
          // 返回消费记录页（对齐 extract recharge → invoice 导航）
          window.location.href = '/user/finance/invoice';
        }}
      />

      {detailQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>
      ) : (
        <div style={{ display: 'grid', gap: 16, maxWidth: 480 }}>
          {/* 订单信息 */}
          <Card>
            <CardContent>
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>订单信息</h3>
              {detail ? (
                <div style={{ display: 'grid', gap: 8, fontSize: 14, color: 'var(--text-secondary, #525252)' }}>
                  <Row label="订单号" value={detail.order_no || detail.id || orderId} />
                  <Row label="商品" value={detail.product_name || '-'} />
                  <Row label="金额" value={detail.amount !== undefined ? Number(detail.amount).toFixed(2) + ' 元' : '-'} />
                  <Row label="状态" value={detail.status || '-'} />
                </div>
              ) : (
                <p style={{ margin: 0, color: 'var(--text-tertiary, #737373)' }}>暂无订单信息</p>
              )}
            </CardContent>
          </Card>

          {/* 充值表单 */}
          <Card>
            <CardContent>
              <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>充值</h3>
              <Input
                label="充值金额（元）"
                placeholder="请输入充值金额"
                value={amount}
                onValueChange={setAmount}
                maxLength={10}
              />
              <Button
                color="primary"
                variant="solid"
                fullWidth
                isDisabled={paying}
                isLoading={paying}
                style={{ marginTop: 16 }}
                onPress={submitRecharge}
              >
                提交充值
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

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <span style={{ color: 'var(--text-tertiary, #737373)' }}>{label}</span>
      <span style={{ color: 'var(--text-primary, #171717)' }}>{value}</span>
    </div>
  );
}
