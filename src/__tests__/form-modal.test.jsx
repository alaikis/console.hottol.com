import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Input, Checkbox, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '../components/FormControls';
import { ModalRoot, ModalContainer, ModalHeader, ModalBody, ModalFooter } from '../components/Modal';
import { Radio, ListBox, Button } from '@heroui/react';
import SmsSignPage from '../../app/(portal)/(devops)/devops/sms/sign/page';

vi.mock('@/lib/request', function () {
  function ok(data) {
    return Promise.resolve({ data: { code: 200, data: data }, status: 200, headers: {}, config: {} });
  }
  return {
    default: function HttpPost(url) {
      if (url.indexOf('smssignlist') >= 0) return ok({ total: 0, data: [] });
      if (url.indexOf('smsapplist') >= 0) return ok({ total: 0, data: [] });
      return ok({ code: 200, data: [] });
    },
    AdminPost: function () { return ok({}); },
    GWPost: function () { return ok({}); },
    HttpPostBlob: function () { return ok({}); },
    clearSsoRedirectGuard: function () {},
    getSigure: function () {},
    GWAPI: {},
    BaseUrl: {},
  };
});

function wrap(node) {
  var client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(React.createElement(QueryClientProvider, { client: client }, node));
}

describe('FormControls 兼容层', () => {
  it('Input 支持 label/onValueChange/endContent', function () {
    var val = '';
    var spy = vi.fn(function (v) { val = v; });
    var utils = render(
      React.createElement(Input, {
        label: '名称',
        value: val,
        onValueChange: spy,
        endContent: React.createElement('span', { 'data-testid': 'end' }, '尾'),
      })
    );
    var input = utils.getByLabelText('名称');
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(spy).toHaveBeenCalledWith('abc');
    expect(utils.getByTestId('end')).toBeTruthy();
  });

  it('Checkbox 与 RadioGroup 支持 onValueChange', function () {
    var checkedSpy = vi.fn();
    var c = render(React.createElement(Checkbox, { isSelected: false, onValueChange: checkedSpy }, '勾选'));
    fireEvent.click(c.getByRole('checkbox'));
    expect(checkedSpy).toHaveBeenCalledWith(true);

    var radioSpy = vi.fn();
    var r = render(
      React.createElement(
        RadioGroup,
        { value: 'a', onValueChange: radioSpy },
        React.createElement(Radio, { value: 'a', key: 'a' }, React.createElement(Radio.Content, null, React.createElement(Radio.Control, null, React.createElement(Radio.Indicator)), 'A')),
        React.createElement(Radio, { value: 'b', key: 'b' }, React.createElement(Radio.Content, null, React.createElement(Radio.Control, null, React.createElement(Radio.Indicator)), 'B'))
      )
    );
    fireEvent.click(r.getByText('B'));
    expect(radioSpy).toHaveBeenCalledWith('b');
  });

  it('SelectRoot + ListBox 可选', async function () {
    var spy = vi.fn();
    var utils = render(
      React.createElement(
        SelectRoot,
        { placeholder: '选择', selectedKey: 'a', onSelectionChange: spy },
        React.createElement(SelectTrigger, null, React.createElement(SelectValue, null)),
        React.createElement(
          SelectPopover,
          null,
          React.createElement(
            ListBox,
            { 'aria-label': '选项' },
            React.createElement(ListBox.Item, { id: 'a', key: 'a', textValue: 'A' }, 'A'),
            React.createElement(ListBox.Item, { id: 'b', key: 'b', textValue: 'B' }, 'B')
          )
        )
      )
    );
    var trigger = utils.container.querySelector('[data-slot="select-trigger"], button');
    fireEvent.mouseDown(trigger, { button: 0 });
    fireEvent.click(trigger);
    await waitFor(function () {
      expect(document.body.textContent).toContain('B');
    });
    fireEvent.click(Array.from(document.body.querySelectorAll('[role="option"]')).find(function (el) { return el.textContent.indexOf('B') >= 0; }));
    expect(spy).toHaveBeenCalledWith('b');
  });
});

describe('Modal 兼容层与页面弹窗', () => {
  it('ModalRoot + Container/Dialog 结构可渲染受控弹窗', async function () {
    render(
      React.createElement(
        ModalRoot,
        { isOpen: true, onClose: function () {} },
        React.createElement(
          ModalContainer,
          null,
          React.createElement(ModalHeader, null, '测试弹窗'),
          React.createElement(ModalBody, null, '弹窗内容'),
          React.createElement(ModalFooter, null, React.createElement(Button, null, '确定'))
        )
      )
    );
    await waitFor(function () {
      expect(document.body.textContent).toContain('弹窗内容');
    });
  });

  it('短信签名页点击「新增签名」可打开弹窗并编辑输入框', async function () {
    var utils = wrap(React.createElement(SmsSignPage));
    fireEvent.click(utils.getByText('新增签名'));
    await waitFor(function () {
      expect(document.body.textContent).toContain('短信签名管理');
    });
    var input = utils.getByLabelText('签名名称');
    fireEvent.change(input, { target: { value: '测试签名' } });
    expect(input.value).toBe('测试签名');
  });
});
