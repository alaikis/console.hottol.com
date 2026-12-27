'use client';

// /corp/info — 企业信息（'use client' + React Query + HeroUI）
// 对齐 v1 Merchant：个人中心（基本信息 + 企业资料 + 安全管理）
// API：system/user/current / merchant/information / merchant/update / system/user/password
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Button, Input, Spinner, Alert,
} from '@heroui/react';
import { PageHeader } from '@/components/PageHeader';
import { useToast } from '@heroui/react';
import apis from '@/lib/apis';

export default function CorpInfoPage() {
  var queryClient = useQueryClient();
  var toast = useToast();

  var [merchantForm, setMerchantForm] = useState({});
  var [pwForm, setPwForm] = useState({});

  // 当前用户（对齐 v1 getUser → system/user/current）
  var userQuery = useQuery({
    queryKey: ['userCurrent'],
    queryFn: function () {
      return apis.userCurrent();
    },
  });
  var user = (userQuery.data && userQuery.data.data) || {};

  // 企业信息（对齐 v1 getMerchant → merchant/information）
  var merchantQuery = useQuery({
    queryKey: ['merchantInformation'],
    queryFn: function () {
      return apis.merchantInformation();
    },
  });
  var merchant = (merchantQuery.data && merchantQuery.data.data) || {};
  var isBusiness = merchant.userType === 'business' || merchant.userType === 'bussniess';

  // 保存企业信息（对齐 v1 handleMerchantSubmit → merchant/update）
  var saveMerchantMutation = useMutation({
    mutationFn: function (payload) {
      return apis.merchantUpdate(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast({ title: '企业信息更新成功', type: 'success' });
        queryClient.invalidateQueries({ queryKey: ['merchantInformation'] });
      } else {
        toast({ title: (res.data && res.data.msg) || '企业信息更新失败', type: 'error' });
      }
    },
    onError: function (err) {
      toast({ title: (err && err.message) || '请求失败，请稍后重试', type: 'error' });
    },
  });

  // 修改密码（对齐 v1 handlePasswordSubmit → system/user/password）
  var passwordMutation = useMutation({
    mutationFn: function (payload) {
      return apis.userPassword(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast({ title: '密码修改成功，请使用新密码登录', type: 'success' });
        setPwForm({});
      } else {
        toast({ title: (res.data && res.data.msg) || '密码修改失败', type: 'error' });
      }
    },
    onError: function (err) {
      toast({ title: (err && err.message) || '请求失败，请稍后重试', type: 'error' });
    },
  });

  var setMerchantField = function (key, value) {
    setMerchantForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var setPwField = function (key, value) {
    setPwForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var cardStyle = {
    border: '1px solid var(--border, #e8e8e8)',
    borderRadius: 'var(--radius, 8px)',
    background: 'var(--bg, #fff)',
    padding: 'var(--space-lg, 24px)',
  };

  var descRowStyle = {
    display: 'flex',
    padding: '10px 0',
    borderBottom: '1px solid var(--border, #f0f0f0)',
    fontSize: 14,
  };

  return (
    <div>
      <PageHeader
        title="个人中心"
        subTitle="管理您的账户基本信息、企业资料和登录安全"
      />

      <div style={{ display: 'flex', gap: 20, marginTop: 16, flexWrap: 'wrap' }}>
        {/* 左：基本信息 + 企业资料 */}
        <div style={{ flex: 1, minWidth: 320, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* 基本信息卡片 */}
          <div style={cardStyle}>
            <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 16px' }}>基本信息</h3>
            {userQuery.isLoading ? (
              <div style={{ padding: 20, textAlign: 'center' }}><Spinner size="md" /></div>
            ) : userQuery.isError ? (
              <Alert color="danger" variant="soft">{(userQuery.error && userQuery.error.message) || '加载失败'}</Alert>
            ) : (
              <div>
                <div style={descRowStyle}>
                  <span style={{ width: 100, color: 'var(--text-tertiary, #737373)' }}>用户昵称</span>
                  <span>{user.nickName || '-'}</span>
                </div>
                <div style={descRowStyle}>
                  <span style={{ width: 100, color: 'var(--text-tertiary, #737373)' }}>登录邮箱</span>
                  <span>{user.email || '-'}</span>
                </div>
                <div style={descRowStyle}>
                  <span style={{ width: 100, color: 'var(--text-tertiary, #737373)' }}>手机号码</span>
                  <span>{user.mobile || '-'}</span>
                </div>
                <div style={descRowStyle}>
                  <span style={{ width: 100, color: 'var(--text-tertiary, #737373)' }}>用户组别</span>
                  <span>{user.group ? user.group.name : '-'}</span>
                </div>
                <div style={descRowStyle}>
                  <span style={{ width: 100, color: 'var(--text-tertiary, #737373)' }}>账户类型</span>
                  <span style={{ color: user.superUser ? 'var(--primary, #1a1a1a)' : 'var(--text-secondary, #525252)' }}>
                    {user.superUser ? '超级管理员' : '普通用户'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 企业资料卡片 */}
          <div style={cardStyle}>
            <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 16px' }}>企业资料</h3>
            {merchantQuery.isLoading ? (
              <div style={{ padding: 20, textAlign: 'center' }}><Spinner size="md" /></div>
            ) : merchantQuery.isError ? (
              <Alert color="danger" variant="soft">{(merchantQuery.error && merchantQuery.error.message) || '加载失败'}</Alert>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Input
                  label="公司名称"
                  placeholder="请输入公司名称"
                  value={merchantForm.name !== undefined ? merchantForm.name : (merchant.name || '')}
                  onValueChange={function (v) { setMerchantField('name', v); }}
                />
                <Input
                  label="联系人"
                  placeholder="请输入联系人姓名"
                  value={merchantForm.contract !== undefined ? merchantForm.contract : (merchant.contract || '')}
                  onValueChange={function (v) { setMerchantField('contract', v); }}
                />
                <Input
                  label="纳税人识别号"
                  placeholder="请输入纳税人识别号"
                  value={merchantForm.taxNumber !== undefined ? merchantForm.taxNumber : (merchant.taxNumber || '')}
                  onValueChange={function (v) { setMerchantField('taxNumber', v); }}
                />
                <div style={{ fontSize: 14 }}>
                  <span style={{ color: 'var(--text-tertiary, #737373)' }}>账户类型：</span>
                  {isBusiness ? '企业账户' : '个人账户'}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <Button
                    size="sm"
                    variant="solid"
                    isPending={saveMerchantMutation.isPending}
                    onPress={function () {
                      var payload = Object.assign({}, merchant, merchantForm);
                      if (!payload.name) { toast({ title: '请输入公司名称', type: 'warning' }); return; }
                      if (!payload.contract) { toast({ title: '请输入联系人', type: 'warning' }); return; }
                      saveMerchantMutation.mutate(payload);
                    }}
                  >
                    保存企业信息
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 右：安全管理 */}
        <div style={{ flex: 1, minWidth: 320 }}>
          <div style={cardStyle}>
            <h3 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 16px' }}>安全管理</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label="当前密码"
                placeholder="请输入当前密码"
                type="password"
                value={pwForm.oldPassword || ''}
                onValueChange={function (v) { setPwField('oldPassword', v); }}
              />
              <Input
                label="新密码"
                placeholder="请输入新密码"
                type="password"
                value={pwForm.newPassword || ''}
                onValueChange={function (v) { setPwField('newPassword', v); }}
              />
              <Input
                label="确认新密码"
                placeholder="请再次输入新密码"
                type="password"
                value={pwForm.confirmPassword || ''}
                onValueChange={function (v) { setPwField('confirmPassword', v); }}
              />
              <div style={{ textAlign: 'right' }}>
                <Button
                  size="sm"
                  variant="solid"
                  isPending={passwordMutation.isPending}
                  onPress={function () {
                    if (!pwForm.oldPassword) { toast({ title: '请输入当前密码', type: 'warning' }); return; }
                    if (!pwForm.newPassword) { toast({ title: '请输入新密码', type: 'warning' }); return; }
                    if (pwForm.newPassword.length < 6) { toast({ title: '密码长度不能少于6位', type: 'warning' }); return; }
                    if (pwForm.newPassword !== pwForm.confirmPassword) { toast({ title: '两次输入的密码不一致', type: 'warning' }); return; }
                    passwordMutation.mutate({
                      oldPassword: pwForm.oldPassword,
                      newPassword: pwForm.newPassword,
                    });
                  }}
                >
                  修改密码
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
