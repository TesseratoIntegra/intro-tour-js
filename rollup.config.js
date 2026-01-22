import resolve from '@rollup/plugin-node-resolve';
import typescript from '@rollup/plugin-typescript';

export default [
  // ESM build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/intro-tour.esm.js',
      format: 'esm',
      sourcemap: true
    },
    external: ['intro.js'],
    plugins: [
      resolve(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: true,
        declarationDir: './dist/types'
      })
    ]
  },
  // CommonJS build
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/intro-tour.cjs.js',
      format: 'cjs',
      sourcemap: true,
      exports: 'named'
    },
    external: ['intro.js'],
    plugins: [
      resolve(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false
      })
    ]
  },
  // UMD build (for browsers)
  {
    input: 'src/index.ts',
    output: {
      file: 'dist/intro-tour.umd.js',
      format: 'umd',
      name: 'IntroTour',
      sourcemap: true,
      globals: {
        'intro.js': 'introJs'
      }
    },
    external: ['intro.js'],
    plugins: [
      resolve(),
      typescript({
        tsconfig: './tsconfig.json',
        declaration: false
      })
    ]
  }
];
