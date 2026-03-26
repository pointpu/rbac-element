# Contributing

We welcome contributions to **rbac-element**! Please follow the guidelines below to keep the process smooth.

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Install dependencies:

```bash
npm install
```

4. Start the dev server:

```bash
npm run dev
```

## Code Style

This project uses automated tooling to enforce consistent code style:

- **ESLint** for TypeScript/React linting
- **Prettier** for code formatting
- **Stylelint** for CSS linting

Before submitting a PR, make sure your code passes all checks:

```bash
npm run lint
npm run format:check
npm run stylelint
```

To auto-fix issues:

```bash
npm run lint:fix
npm run format
```

## Pull Requests

1. Create a feature branch from `main`
2. Make your changes with clear, concise commits
3. Ensure `npm run build` completes without errors
4. Open a PR against `main` with a description of changes

## Reporting Issues

Use GitHub Issues to report bugs or request features. Please include:

- Steps to reproduce (for bugs)
- Expected vs actual behavior
- Browser and OS information

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).
