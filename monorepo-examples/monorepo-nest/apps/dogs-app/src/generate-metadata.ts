import { PluginMetadataGenerator } from '@nestjs/cli/lib/compiler/plugins/plugin-metadata-generator';
import { ReadonlyVisitor } from '@nestjs/swagger/dist/plugin';

const generator = new PluginMetadataGenerator();
generator.generate({
  visitors: [
    new ReadonlyVisitor({
      dtoFileNameSuffix: ['.dto.ts', '.entity.ts'],
      classTransformerShim: false,
      introspectComments: true,
      skipAutoHttpCode: false,
      pathToSource: __dirname,
    }),
  ],
  outputDir: __dirname,
  watch: true,
  tsconfigPath: 'apps/dogs-app/tsconfig.app.json',
});
