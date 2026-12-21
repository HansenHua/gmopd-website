# GMOPD

**Multi-Teacher On-Policy Distillation via Gated Meta-Learning**  
Xingyuan Hua, Sheng Yue, and Ju Ren

[Project website](https://hansenhua.github.io/gmopd-website/) · [Paper (PDF)](gmopd.pdf) · [Training code (ZIP)](gmopd-code.zip)

The bilingual project page illustrates how GMOPD combines teacher-specific rank gates with a shared low-rank update. Its interactive charts show results across six domains from Tables 4–6 of the paper.

The code archive contains a snapshot of the training implementation. Model weights and the upstream `verl` framework are separate dependencies. See the README in the archive for setup instructions.

## Local preview

Run `python -m http.server 8000` in the repository root and open [localhost:8000](http://localhost:8000/). All website assets are local. GitHub Pages serves the root of the `main` branch.

Inter is distributed under the [SIL Open Font License](OFL.txt).
