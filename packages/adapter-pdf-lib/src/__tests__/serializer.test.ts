import { describe, it, expect } from 'vitest';
import { serializeTemplate } from '../serializer';
import { deserializeTemplate } from '../deserializer';
import type { PdfTemplate } from '@pdf-designer/core';

const sampleTemplate: PdfTemplate = {
  pages: [
    {
      width: 595,
      height: 842,
      elements: [
        {
          id: 'el_test1',
          type: 'text',
          x: 100,
          y: 200,
          text: 'Hello World',
          fontSize: 14,
          fontFamily: 'Helvetica',
          color: '#000000',
        },
        {
          id: 'el_test2',
          type: 'rect',
          x: 50,
          y: 100,
          width: 200,
          height: 100,
          fillColor: '#e0e0e0',
        },
      ],
    },
  ],
  metadata: {
    name: 'Test Template',
  },
};

describe('serializeTemplate', () => {
  it('should produce valid TypeScript', () => {
    const result = serializeTemplate(sampleTemplate);
    expect(result).toContain("import { definePdfTemplate } from '@pdf-designer/core'");
    expect(result).toContain('export default definePdfTemplate(');
  });

  it('should include all elements', () => {
    const result = serializeTemplate(sampleTemplate);
    expect(result).toContain('el_test1');
    expect(result).toContain('el_test2');
    expect(result).toContain('Hello World');
  });
});

describe('deserializeTemplate', () => {
  it('should round-trip serialize → deserialize', () => {
    const serialized = serializeTemplate(sampleTemplate);
    const deserialized = deserializeTemplate(serialized);

    expect(deserialized.pages).toHaveLength(1);
    expect(deserialized.pages[0].elements).toHaveLength(2);
    expect(deserialized.pages[0].elements[0].id).toBe('el_test1');
    expect(deserialized.metadata?.name).toBe('Test Template');
  });

  it('should throw on invalid content', () => {
    expect(() => deserializeTemplate('const x = 1;')).toThrow(
      'Could not find definePdfTemplate()',
    );
  });

  it('should throw on malformed JSON', () => {
    const badContent = "import { definePdfTemplate } from '@pdf-designer/core';\nexport default definePdfTemplate({ invalid });";
    expect(() => deserializeTemplate(badContent)).toThrow();
  });
});
