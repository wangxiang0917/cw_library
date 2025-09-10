import Component from '../index';

export default {
  id: 'tsu-u-navbar-multi-examples',
  title: '组件列表/TsuUNavbarMulti/示例',
  component: Component,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/configure/story-layout
    layout: 'padded',
  },
  // More on argTypes: https://storybook.js.org/docs/api/argtypes
  argTypes: {},
};

export const Example1 = {
  name: '基本用法',
  render: (args, { argTypes }) => ({
    props: Object.keys(argTypes),
    template: '<tsu-u-navbar-multi v-bind="$props"></tsu-u-navbar-multi>',
  }),
  args: {
    text: 'Hello world',
  },
};
