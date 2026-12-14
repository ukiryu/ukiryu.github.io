// Site configuration
export const config = {
  // Base URL for the site
  baseUrl: 'https://www.ukiryu.com',

  // Register branch (change to 'main' or other branch as needed)
  registerBranch: 'v1',

  // Documentation URLs
  docs: {
    ukiryu: 'https://www.ukiryu.com/ukiryu/',
    register: 'https://github.com/ukiryu/register#readme',
    schemas: 'https://github.com/ukiryu/schemas#readme',
  },

  // GitHub URLs
  github: {
    ukiryu: 'https://github.com/ukiryu/ukiryu',
    register: 'https://github.com/ukiryu/register',
    schemas: 'https://github.com/ukiryu/schemas',
    organization: 'https://github.com/ukiryu',
  },

  // RubyGems
  rubygems: {
    ukiryu: 'https://rubygems.org/gems/ukiryu',
  },

  // Ribose
  ribose: 'https://www.ribose.com',

  // Site metadata
  site: {
    title: 'Ukiryu',
    description: 'OpenAPI for CLI Tools. A declarative framework for defining command-line interfaces with platform-adaptive execution, type safety, and version management.',
    keywords: ['cli', 'command-line', 'declarative', 'openapi', 'yaml', 'ruby', 'cross-platform', 'type-safe', 'versioning'],
  },
}

export default config
