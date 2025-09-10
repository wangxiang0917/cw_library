import Component from '../index';

export default {
  id: 'yx-user-login-blocks',
  title: '组件列表/YxUserLogin/内置区块',
  component: Component,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/configure/story-layout
    layout: 'centered',
  },
};

export const Default = {
  name: '基本用法',
  render: () => ({
    template: '<yx-user-login></yx-user-login>',
  }),
};
