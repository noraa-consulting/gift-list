# Experiments

Trials behind the design. They're kept on purpose, but the site doesn't use them. `npm test` runs their tests.

- `shared-record/` plays out a year of visits, then wipes the host, to see how much visitors' devices bring back. The results are in [DESIGN.md](../DESIGN.md) under "Does the hosting idea work?". Run it with `node experiments/shared-record/simulate.mjs`.
- `no-host/` tries out settling who picked a gift first when there's no host, using times signed by several relays. The relay in [`relay/`](../relay/README.md) can already sign them.
