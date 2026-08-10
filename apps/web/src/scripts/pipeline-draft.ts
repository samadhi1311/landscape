import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type DraftParts = {
  boundary: Element | null;
  label: Element | null;
  sequence: Element[];
  dimRule: Element | null;
  dimLabel: Element | null;
  connector: Element | null;
  connRule: Element | null;
  endpoint: Element | null;
  caption: Element | null;
};

function buildTimeline(tl: gsap.core.Timeline, parts: DraftParts): void {
  const {
    boundary,
    label,
    sequence,
    dimRule,
    dimLabel,
    connector,
    connRule,
    endpoint,
    caption,
  } = parts;

  tl.to(boundary, { autoAlpha: 1, duration: 0.3 }, 0)
    .to(label, { autoAlpha: 1, y: 0, duration: 0.28 }, 0.04)
    .to(caption, { autoAlpha: 1, duration: 0.35 }, 0.1);

  sequence.forEach((node: Element, i: number) => {
    tl.to(node, { autoAlpha: 1, y: 0, duration: 0.32 }, 0.16 + i * 0.11);
  });

  const after = 0.16 + sequence.length * 0.11;

  tl.to(dimRule, { strokeDashoffset: 0, duration: 0.5 }, after * 0.35)
    .to(dimLabel, { autoAlpha: 1, duration: 0.28 }, after * 0.45)
    .to(connector, { autoAlpha: 1, y: 0, duration: 0.3 }, after + 0.08)
    .to(connRule, { strokeDashoffset: 0, duration: 0.35 }, after + 0.08)
    .to(endpoint, { autoAlpha: 1, y: 0, duration: 0.36 }, after + 0.22);
}

function initPipelineDraft(): void {
  const root = document.getElementById('how-it-fits');
  if (!root) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.dataset.draft = 'static';
    return;
  }

  root.dataset.draft = 'gsap';

  const track = root.querySelector('.pipeline__track');
  const boundary = root.querySelector('.boundary');
  const label = root.querySelector('.boundary__label');
  const stageNodes = gsap.utils.toArray<Element>('.stage', root);
  const arrowNodes = gsap.utils.toArray<Element>('.arrow', root);
  const dimRule = root.querySelector('.dimension__rule');
  const dimLabel = root.querySelector('.dimension__label');
  const connector = root.querySelector('.connector');
  const connRule = root.querySelector('.connector__rule');
  const endpoint = root.querySelector('.endpoint');
  const caption = root.querySelector('.pipeline__caption');

  const sequence: Element[] = [];
  stageNodes.forEach((stage: Element, i: number) => {
    sequence.push(stage);
    if (arrowNodes[i]) sequence.push(arrowNodes[i]);
  });

  const titleBar = document.querySelector('.title-bar');
  const barOffset = (): number =>
    Math.ceil((titleBar?.getBoundingClientRect().height ?? 44) + 8);

  const prep = (): void => {
    gsap.set([label, ...stageNodes, ...arrowNodes, connector, endpoint], {
      autoAlpha: 0,
      y: -14,
    });
    gsap.set(dimLabel, { autoAlpha: 0 });
    gsap.set(boundary, { autoAlpha: 0.35 });
    gsap.set([dimRule, connRule], { strokeDashoffset: 100 });
    gsap.set(caption, { autoAlpha: 0.35 });
  };

  const scrubDraft = (): void => {
    prep();
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: track,
        start: () => `top ${barOffset()}px`,
        end: 'bottom bottom',
        scrub: 1.15,
        invalidateOnRefresh: true,
      },
    });
    buildTimeline(tl, {
      boundary,
      label,
      sequence,
      dimRule,
      dimLabel,
      connector,
      connRule,
      endpoint,
      caption,
    });
  };

  const mm = gsap.matchMedia();

  mm.add('(min-width: 901px)', () => {
    const ctx = gsap.context(scrubDraft, root);
    return () => ctx.revert();
  });

  mm.add('(max-width: 900px)', () => {
    const ctx = gsap.context(scrubDraft, root);
    return () => ctx.revert();
  });
}

initPipelineDraft();
