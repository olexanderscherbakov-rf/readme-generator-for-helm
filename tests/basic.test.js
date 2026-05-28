
import fs from 'node:fs';
import * as tempModule from 'temp';

// Initialize temp package
const temp = tempModule.track();

// Common alias for __dirname not available in ESM
const __dirname = import.meta.dirname;

const expectedReadmeFirstExecution = `${__dirname}/expected-readme.first-execution.md`; // File that must result from executing the tool providing a readme file with only '### Parameters' and values
const testValuesPath = `${__dirname}/test-values.yaml`; // File where the content will end after the tool is executed
const testReadmeSubsequentSectionsPath = `${__dirname}/test-readme.md`; // File where the content will end after the tool is executed
const expectedReadmeSubsequentSectionsPath = `${__dirname}/expected-readme.md`; // File that must result from executing the tool providing the test README and values
const testReadmeLastSectionPath = `${__dirname}/test-readme.last-section.md`; // File where the content will end after the tool is executed
const expectedReadmeLastSectionPath = `${__dirname}/expected-readme.last-section.md`; // File that must result from executing the tool providing the test README and values
const testReadmeLastSectionWithTextBelowPath = `${__dirname}/test-readme.last-section-text-below.md`; // File where the content will end after the tool is executed
const expectedReadmeLastSectionWithTextBelowPath = `${__dirname}/expected-readme.last-section-text-below.md`; // File that must result from executing the tool providing the test README and values
const testSchemaPath = `${__dirname}/test-schema.json`; // File where the content will end after the tool is executed
const expectedSchemaPath = `${__dirname}/expected-schema.json`; // File that must result from executing the tool providing the test README and values
const testReadConfigFile = `${__dirname}/test-readme.config.md`; // Configuration file
const testConfigFile = `${__dirname}/test-config.json`; // Configuration file
const expectedReadmeConfig = `${__dirname}/expected-readme.config.md`; // File where the content will end after the tool is executed

import runReadmeGenerator from '../index.js';

test('Check basic functionality. First execution', () => {
  // Create empty temp file with 'Parameters' section
  const tempFile = temp.path({ prefix: 'readme-generator'});
  const parametersHeader = "# Example\r\n\n## Parameters";
  fs.writeFileSync(tempFile, parametersHeader);
  // Run readme generator with the test files
  const options = {
    readme: tempFile,
    values: testValuesPath,
  };
  runReadmeGenerator(options);
  // Check the output is the expected one
  expect(fs.readFileSync(tempFile)).toEqual(fs.readFileSync(expectedReadmeFirstExecution));
  // Clean temporary file
  temp.cleanupSync();
});

test('Check basic functionality', () => {
  // Run readme generator with the test files
  const options = {
    readme: testReadmeSubsequentSectionsPath,
    values: testValuesPath,
  };
  runReadmeGenerator(options);

  // Check the output is the expected one
  expect(fs.readFileSync(testReadmeSubsequentSectionsPath)).toEqual(fs.readFileSync(expectedReadmeSubsequentSectionsPath));
});

test('Check basic functionality as last in README', () => {
  // Run readme generator with the test files
  const options = {
    readme: testReadmeLastSectionPath,
    values: testValuesPath,
  };
  runReadmeGenerator(options);

  // Check the output is the expected one
  expect(fs.readFileSync(testReadmeLastSectionPath)).toEqual(fs.readFileSync(expectedReadmeLastSectionPath));
});

test('Check basic functionality as last section in README but with text below', () => {
  // Run readme generator with the test files
  const options = {
    readme: testReadmeLastSectionWithTextBelowPath,
    values: testValuesPath,
  };
  runReadmeGenerator(options);

  // Check the output is the expected one
  expect(fs.readFileSync(testReadmeLastSectionWithTextBelowPath)).toEqual(fs.readFileSync(expectedReadmeLastSectionWithTextBelowPath));
});

test('Check schema', () => {
  // Run readme generator with the test files
  const options = {
    schema: testSchemaPath,
    values: testValuesPath,
  };
  runReadmeGenerator(options);

  // Check the output is the expected one
  expect(fs.readFileSync(testSchemaPath)).toEqual(fs.readFileSync(expectedSchemaPath));
});

test('Check config file', () => {
  // Run readme generator with the test files
  const options = {
    readme: testReadConfigFile,
    values: testValuesPath,
    config: testConfigFile,
  };
  runReadmeGenerator(options);

  // Check the output is the expected one
  expect(fs.readFileSync(testReadConfigFile)).toEqual(fs.readFileSync(expectedReadmeConfig));
});

test('Check custom type modifiers from config', () => {
  const tempReadmeFile = temp.path({ prefix: 'readme-generator-custom-modifier-readme'});
  const tempValuesFile = temp.path({ prefix: 'readme-generator-custom-modifier-values'});
  const tempSchemaFile = temp.path({ prefix: 'readme-generator-custom-modifier-schema'});
  const tempConfigFile = temp.path({ prefix: 'readme-generator-custom-modifier-config'});

  fs.writeFileSync(tempReadmeFile, '# Example\n\n## Parameters');
  fs.writeFileSync(tempValuesFile, `## @section Service parameters
## @param service.port [string, number, nullable] Service port
service:
  port: 8080
`);
  fs.writeFileSync(tempConfigFile, JSON.stringify({
    comments: {
      format: '##',
    },
    tags: {
      param: '@param',
      section: '@section',
      descriptionStart: '@descriptionStart',
      descriptionEnd: '@descriptionEnd',
      skip: '@skip',
      extra: '@extra',
    },
    modifiers: {
      array: 'array',
      object: 'object',
      string: 'string',
      nullable: 'nullable',
      default: 'default',
      number: 'number',
    },
    regexp: {
      paramsSectionTitle: 'Parameters',
    },
  }));

  const options = {
    readme: tempReadmeFile,
    values: tempValuesFile,
    schema: tempSchemaFile,
    config: tempConfigFile,
  };

  expect(() => runReadmeGenerator(options)).not.toThrow();

  const schema = JSON.parse(fs.readFileSync(tempSchemaFile));
  expect(schema.properties.service.properties.port.type).toEqual(['string', 'number']);

  temp.cleanupSync();
});

test('Check number modifier from default config', () => {
  const tempReadmeFile = temp.path({ prefix: 'readme-generator-default-number-readme'});
  const tempValuesFile = temp.path({ prefix: 'readme-generator-default-number-values'});
  const tempSchemaFile = temp.path({ prefix: 'readme-generator-default-number-schema'});

  fs.writeFileSync(tempReadmeFile, '# Example\n\n## Parameters');
  fs.writeFileSync(tempValuesFile, `## @section Service parameters
## @param service.port [number] Service port
service:
  port: 8080
`);

  const options = {
    readme: tempReadmeFile,
    values: tempValuesFile,
    schema: tempSchemaFile,
  };

  expect(() => runReadmeGenerator(options)).not.toThrow();

  const schema = JSON.parse(fs.readFileSync(tempSchemaFile));
  expect(schema.properties.service.properties.port.type).toEqual('number');

  temp.cleanupSync();
});
