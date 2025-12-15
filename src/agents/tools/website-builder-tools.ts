import { BaseTool } from './base-tool.js';
import { ToolInput, ToolOutput } from '../../types/index.js';
import { z } from 'zod';

export class ScaffoldComponentTool extends BaseTool {
  name = 'scaffold_component';
  description = 'Scaffolds a new UI component with the specified properties';
  schema = z.object({
    componentName: z.string().describe('The component name'),
    componentType: z.enum(['button', 'form', 'card', 'modal', 'navbar', 'custom']).describe('The component type'),
    props: z.record(z.any()).optional().describe('Component properties'),
    template: z.string().optional().describe('Template string for the component'),
  });

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { componentName, componentType, props = {}, template = '' } = input;

      const scaffolding = {
        name: componentName,
        type: componentType,
        props,
        template: template || this.getDefaultTemplate(componentType),
        metadata: {
          generatedAt: new Date().toISOString(),
          version: '1.0.0',
        },
      };

      return {
        success: true,
        data: scaffolding,
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to scaffold component: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  private getDefaultTemplate(type: string): string {
    const templates: Record<string, string> = {
      button: `<button class="btn btn-${this.getRandomClass()}">{{ label }}</button>`,
      form: `<form class="form form-${this.getRandomClass()}">
  <input type="text" placeholder="Enter input" />
  <button type="submit">Submit</button>
</form>`,
      card: `<div class="card card-${this.getRandomClass()}">
  <div class="card-header">{{ title }}</div>
  <div class="card-body">{{ content }}</div>
</div>`,
      modal: `<div class="modal modal-${this.getRandomClass()}">
  <div class="modal-header">{{ title }}</div>
  <div class="modal-body">{{ content }}</div>
  <div class="modal-footer"><button>Close</button></div>
</div>`,
      navbar: `<nav class="navbar navbar-${this.getRandomClass()}">
  <a href="/">Home</a>
  <a href="/about">About</a>
</nav>`,
      custom: `<div class="custom custom-${this.getRandomClass()}">{{ content }}</div>`,
    };
    return templates[type] || '';
  }

  private getRandomClass(): string {
    const classes = ['primary', 'secondary', 'success', 'danger', 'warning'];
    return classes[Math.floor(Math.random() * classes.length)];
  }
}

export class ValidateComponentTool extends BaseTool {
  name = 'validate_component';
  description = 'Validates a component structure and properties';
  schema = z.object({
    component: z.record(z.any()).describe('The component object to validate'),
  });

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { component } = input;

      const errors: string[] = [];
      if (!component.name) errors.push('Component must have a name');
      if (!component.type) errors.push('Component must have a type');

      if (errors.length > 0) {
        return {
          success: false,
          error: `Validation failed: ${errors.join(', ')}`,
        };
      }

      return {
        success: true,
        data: {
          valid: true,
          component: component.name,
          warnings: [],
        },
      };
    } catch (error) {
      return {
        success: false,
        error: `Validation error: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}

export class RenderPreviewTool extends BaseTool {
  name = 'render_preview';
  description = 'Generates a preview of the component';
  schema = z.object({
    component: z.record(z.any()).describe('The component to render'),
    data: z.record(z.any()).optional().describe('Data to populate in the preview'),
  });

  async execute(input: ToolInput): Promise<ToolOutput> {
    try {
      const { component, data = {} } = input;

      const html = this.renderHtml(component, data);

      return {
        success: true,
        data: {
          html,
          componentName: component.name,
        },
      };
    } catch (error) {
      return {
        success: false,
        error: `Preview generation failed: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  private renderHtml(component: Record<string, any>, data: Record<string, any>): string {
    let html = component.template || '';

    Object.entries(data).forEach(([key, value]) => {
      html = html.replace(new RegExp(`{{ ${key} }}`, 'g'), String(value));
    });

    html = html.replace(/{{ \w+ }}/g, '[placeholder]');

    return `<div class="preview-${component.type}">
  ${html}
  <style>
    .preview-${component.type} { padding: 1rem; border: 1px solid #ccc; }
  </style>
</div>`;
  }
}
