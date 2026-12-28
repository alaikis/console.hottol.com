'use client';

// ConfirmDialog — 确认框包装件（替代 antd Modal.confirm 命令式）
// 57 页重写时 import ConfirmDialog 替代 antd Modal.confirm({title, content, onOk, onCancel})
// HeroUI Modal 是 Radix 受控复合组件（ModalRoot + ModalBody/ModalFooter），
// 本包装件封装命令式调用语义：页面层 useState 控制 open，传 onOk/onCancel/title/content/danger

import { useState } from 'react';
import {
  ModalRoot,
  ModalBody,
  ModalFooter,
  ModalContainer,
  Button,
} from '@heroui/react';

export function ConfirmDialog({
  open = false,
  onOk,
  onCancel,
  title = '确认操作',
  content,
  okText = '确定',
  cancelText = '取消',
  danger = false,
  loading = false,
  ...rest
}) {
  return (
    <ModalRoot
      isOpen={open}
      onOpenChange={(isOpen) => { if (!isOpen && onCancel) onCancel(); }}
      {...rest}
    >
      <ModalContainer>
        <ModalBody>
          <h3 style={{ margin: '0 0 var(--space-md, 16px)', fontSize: 'var(--font-size-lg, 16px)', color: 'var(--text-primary, #171717)' }}>
            {title}
          </h3>
          {content && (
            <p style={{ margin: 0, color: 'var(--text-secondary, #525252)', fontSize: 'var(--font-size-md, 14px)' }}>
              {content}
            </p>
          )}
        </ModalBody>
        <ModalFooter>
          <Button
            variant="flat"
            size="sm"
            onPress={onCancel}
            isDisabled={loading}
            style={{ color: 'var(--text-secondary, #525252)' }}
          >
            {cancelText}
          </Button>
          <Button
            color={danger ? 'danger' : 'primary'}
            size="sm"
            onPress={onOk}
            isLoading={loading}
          >
            {okText}
          </Button>
        </ModalFooter>
      </ModalContainer>
    </ModalRoot>
  );
}

// 命令式辅助：返回 state + open/close，需在组件内渲染 <ConfirmDialog {...state} />
// 替代 antd Modal.confirm 的模块级命令式调用（HeroUI 无命令式 Modal API）
export function useConfirm() {
  const [state, setState] = useState(null);
  const open = (opts) => setState({ open: true, ...opts });
  const close = () => setState((s) => (s ? { ...s, open: false } : s));
  return { state, open, close };
}

export default ConfirmDialog;
