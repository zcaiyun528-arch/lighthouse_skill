# LHCI Config Patterns

Use these patterns when setting up local Lighthouse CI. Keep configs small at first, then tighten thresholds after a reliable baseline exists.

## Single Page Local Optimization

```js
module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3000/target-page'],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop'
      }
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['warn', { minScore: 0.95 }],
        'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['warn', { maxNumericValue: 200 }],
        'dom-size': ['warn', { maxNumericValue: 1500 }]
      }
    },
    upload: {
      target: 'filesystem',
      outputDir: './reports/lhci'
    }
  }
}
```

## Multi Route Batch

```js
module.exports = {
  ci: {
    collect: {
      url: [
        'http://localhost:3000/',
        'http://localhost:3000/pricing',
        'http://localhost:3000/blog/example',
        'http://localhost:3000/app'
      ],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop'
      }
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.85 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['warn', { minScore: 0.95 }]
      }
    },
    upload: {
      target: 'filesystem',
      outputDir: './reports/lhci'
    }
  }
}
```

## Separate Mobile And Desktop

Prefer two config files when a team tracks both:

```text
lighthouserc.desktop.cjs
lighthouserc.mobile.cjs
```

Keep output directories separate:

```text
reports/lhci/desktop/
reports/lhci/mobile/
```

## CI Notes

- Use `lhci autorun` when the project has a stable build and server startup flow.
- Use separate `collect`, `assert`, and `upload` commands when debugging CI failures.
- Start with `warn` for performance thresholds until baseline variability is understood.
- Use `error` for critical accessibility gates if the team is ready to block merges.
- Avoid testing too many routes on every PR; use representative route templates and run larger batches nightly.

## Threshold Tuning

- Tighten thresholds from measured baseline plus realistic improvement goals.
- Do not copy aggressive thresholds from another project without measuring local variance.
- Run at least 3 times for noisy metrics.
- Track metric thresholds alongside category scores; category scores alone can hide regressions.
