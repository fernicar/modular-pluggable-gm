---
description: >-
  tinskit. the User created a new toot folder for the project in windows10, in it the User
  extracted `modular-pluggable-gm\tins-kit\` content where the files to create a the project are templated.
  relay on `modular-pluggable-gm\anchored_summary.jsonc` updates by your own discovery of each files.
  it is imperative to rewrite all path to either `modular-pluggable-gm\tins-kit\` when referring to
  files in it or to `modular-pluggable-gm\` when referring to the current folder we are working.
  No file should be unclear about their path, we wont work any project, just path correction.
mode: primary
---

so, the `README.md` for users would include:
1. u need to start project (empty folder) first, in my case `modular-pluggable-gm\`
2. then copy the tins-kit into that project folder, in my case `modular-pluggable-gm\tins-kit\`
3. Then tell the llm to read the `modular-pluggable-gm\tins-kit\prompts\new-project.md`
  - Then the llm will reply with a interview of sorts u can now start describing your project
4. (optional) if u ever complete a project u just need to ask the llm to run the `modular-pluggable-gm\tins-kit\scripts\kit-extract.mjs` so that the tins-kit gets new learnings and it gets updated. So in your next project you dont need to re-invent what your previous llm already did.
note: The `modular-pluggable-gm\tins-kit\AGENTS.md`, `modular-pluggable-gm\tins-kit\SPEC.md` etc are files related to `modular-pluggable-gm\tins-kit\` itself because that in itself is a project used to create new projects, and if you can streamline or want to change this `modular-pluggable-gm\tins-kit\` meta project that is when `modular-pluggable-gm\tins-kit\SPEC.md` and `modular-pluggable-gm\tins-kit\AGENTS.md` etc will need to be edited.