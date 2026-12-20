# Canonical CZone ZCF regression fixtures

These are the canonical real-world binary fixtures used by the structural parser and by the two consuming CZone plugin repositories.

Keep the corpus byte-for-byte identical when copied elsewhere. Tests should use repository-relative paths; do not depend on local upload paths such as `/mnt/data`.

Current corpus:

- `TestBench.zcf`
- `Compass-Rose-28.06.26.zcf`
- `Persevere-14.07.25.zcf`
- `Sel-Citron-02.04.25.zcf`
- `Meitaki-07.04.25.zcf`
- `Meitaki-2026-10-15.zcf`: the same boat re-saved by a newer Configuration Tool (October 2026). Signal-input records are 6 bytes shorter (no `00 00 00 00 ff ff` before the name) and status-table records 1 byte longer (18-byte header); 123 circuits and 7 modes as listed by its owner's Configuration Tool.
- `SugarShack-20260927-01.zcf`
- `The Pad 04.08.26.zcf`: unmodified 12,028-byte August configuration (SHA-256 `e89d77600b54f07d0a339751c2ad4e34346a451fc05afb540a10c8f6c55a2431`); 76 parsed circuits, 57 visible, 19 hidden, 11 virtual-only, 16 signal inputs (9 switches), 2 modes, 12 modules. Visibility and mappings checked against main.

Controlled variants may be added only with a note documenting the exact byte-level change and its purpose.

## Virtual-switch visibility fixture

- `virtual/Sugar Shack-20261103-04.zcf`: unmodified 15,491-byte ZCF supplied
  for visibility regression on November 10, 2026 (SHA-256:
  `b6e7255c71bf5a928651ad011bd01d1512a0cab2febb7da38b590bca9bfed29c`).
  This configuration contains two virtual-only, single-output circuits with
  explicit All Display Interfaces controls (IDs 120 and 121, module 28 channels
  33 and 32). The proposed visibility rule should expose exactly these two,
  while preserving all other circuit visibility. The nested fixture keeps the
  original seven-file root corpus unchanged, including the exact-file-list
  assertion in `test/fixtures.test.js`. No vessel or circuit name is used
  in the parser's visibility decision.

- `virtual/SugarShack-20261220-01.zcf`: unmodified December 20 Sugar Shack configuration; 113 circuits, SSB Operation 2 (ID 122) with eight shared physical outputs plus dedicated virtual output module 18/channel 32, and the custom category SignalkCategory.

- `virtual/SugarShack-20261221-03.zcf`: unmodified December 21 configuration (SHA-256 `efe23be727602c56a799a304ef750fe3a460aae0900e96d15bb3078466346e9d`); 112 circuits, final SSB Operation (ID 122), custom categories Virtual and Empty Category separated by an undefined slot. Seven Virtual members, three display-visible; four solar charger CHG circuits remain hidden.
