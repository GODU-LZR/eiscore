# Knowledge conversation brain

Only the knowledge Harness profile loads this client module. The enterprise-tree plugin mounts it inside `shell.overlay`; the native composer, history and streamed answer remain visible and interactive.

The DSH 0.1.2-rc.1 adapter follows the current conversation's `[data-chat-flow]` and assistant-step markers. Only an actual reasoning tail (`[data-variant="think"][data-state="running"]` inside `.hWmORq_root[data-streaming]`) opens the large brain in that reasoning row. When reasoning ends, the row contracts to a 112px slot above the answer. Text-only replies do not open the brain. Tool continuations can resume reasoning; they do not finish the animation. Once the turn stops generating, the last brain position fades for exactly 1000ms, then restores every modified row/ancestor style. Switching conversations cancels the old animation immediately.

The brain is an activity visualization. Its pulses do not expose model reasoning or represent a live mapping of ontology nodes. Existing empty-conversation hero behavior is retained. Only the current reasoning row is replaced; the whole `.wSkVaW_viewArea` is never hidden.

Build with `npm ci && npm run build:client` here. `build.mjs` generates `src/reference-brain-scene.js` and bundles `lib/client.js`, the checked-in deployment entry. The official Three.js r180 and OrbitControls vendor files retain their MIT license. No CDN or extra HTTP route is required. The module must precede enterprise-tree in the knowledge patch.

Validate with `node test-knowledge-brain-phase.mjs`, `node test-knowledge-brain-progress.mjs`, `node test-knowledge-enterprise-tree.mjs` and `node test-knowledge-isolation.mjs` from the Harness directory. Verify real reasoning-to-answer transitions, stop/error, tool steps, session switches, responsive placement, and composer availability in a browser. DOM fixtures verify layout, but do not constitute live model verification.

Release only the built brain `lib/client.js` to the actual knowledge-web bind mount. Hold `/opt/huizong-eiscore/.huizong-deploy.lock`, back up the complete knowledge-harness directory, verify the current bundle hash, and recreate only `huizong-eiscore-knowledge-web` with the existing Compose files. Restore that bundle from the complete backup and recreate the same service to roll back. Do not modify business databases, knowledge files, other Harness profiles, authentication, the company site, or other tenants.
