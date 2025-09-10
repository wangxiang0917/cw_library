import Component from '../index';

export default {
  id: 'well-structure-diagram-blocks',
  title: '组件列表/WellStructureDiagram/内置区块',
  component: Component,
  parameters: {
    // Optional parameter to center the component in the Canvas. More info: https://storybook.js.org/docs/configure/story-layout
    layout: 'centered',
  },
};

export const Default = {
  name: '基本用法',
  render: () => ({
    template: '<well-structure-diagram></well-structure-diagram>',
  }),
};
