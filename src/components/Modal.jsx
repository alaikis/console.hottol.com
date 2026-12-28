'use client';

// Modal — HeroUI v3 Modal 兼容包装（页面按 ModalRoot + ModalContainer + Header/Body/Footer 结构编写）
// 补齐 v3 必需的 Modal.Backdrop / Modal.Dialog 结构，并兼容 isOpen/onClose 受控用法
import { createContext, useContext } from 'react';
import { Modal as HeroModal } from '@heroui/react';

var ModalOptionsContext = createContext({});

export function ModalRoot({ isOpen, onClose, onOpenChange, size, placement, children, ...rest }) {
  return (
    <HeroModal
      isOpen={!!isOpen}
      onOpenChange={function (open) {
        if (typeof onOpenChange === 'function') onOpenChange(open);
        if (!open && typeof onClose === 'function') onClose();
      }}
      {...rest}
    >
      <HeroModal.Backdrop>
        <ModalOptionsContext.Provider value={{ size: size, placement: placement }}>
          {children}
        </ModalOptionsContext.Provider>
      </HeroModal.Backdrop>
    </HeroModal>
  );
}

export function ModalContainer({ size, placement, children, ...rest }) {
  var ctx = useContext(ModalOptionsContext);
  return (
    <HeroModal.Container
      size={size || ctx.size}
      placement={placement || ctx.placement}
    >
      <HeroModal.Dialog {...rest}>
        <HeroModal.CloseTrigger />
        {children}
      </HeroModal.Dialog>
    </HeroModal.Container>
  );
}

export function ModalHeader({ children, ...rest }) {
  return (
    <HeroModal.Header {...rest}>
      <HeroModal.Heading>{children}</HeroModal.Heading>
    </HeroModal.Header>
  );
}

export function ModalBody(props) {
  return <HeroModal.Body {...props} />;
}

export function ModalFooter(props) {
  return <HeroModal.Footer {...props} />;
}

// 兼容 <Modal> + <ModalBody>/<ModalFooter> 简写（自动补 ModalContainer/Dialog）
export function Modal({ children, ...rest }) {
  return (
    <ModalRoot {...rest}>
      <ModalContainer>{children}</ModalContainer>
    </ModalRoot>
  );
}

export default ModalRoot;
