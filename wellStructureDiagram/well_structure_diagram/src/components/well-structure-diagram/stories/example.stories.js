import Component from '../index';

export default {
  id: 'well-structure-diagram-examples',
  title: '组件列表/WellStructureDiagram/示例',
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
    template: '<well-structure-diagram v-bind="$props"></well-structure-diagram>',
  }),
  args: {
    text: 'Hello world',
  },
};
