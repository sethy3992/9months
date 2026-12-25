// The questions, answers and explanations live in content.js.
(() => {
  'use strict';
  const questions = window.GIFT.quiz;
  const box = document.getElementById('quizBox');
  const letters = ['A', 'B', 'C', 'D'];
  const art = {
    heart:  ['.pp.pp.','pphpppp','ppppppp','.ppppp.','..ppp..','...p...'],
    spark:  ['...g...','...g...','.g.g.g.','ggggggg','.g.g.g.','...g...','...g...'],
    flower: ['..pp...','.pppp..','ppgppp.','.pgpp..','..pg...','..ggg..','..g.g..'],
    moon:   ['..ggg..','.gg....','gg.....','gg.....','gg..gg.','.ggggg.','..ggg..'],
    world:  ['..bbb..','.bggbb.','bgbgbbb','bggbbbb','bbbbbgb','.bbggb.','..bbb..'],
    ribbon: ['pp...pp','ppp.ppp','.ppppp.','..ggg..','.ppppp.','.pp.pp.','pp...pp'],
    cup:    ['.g.g...','..g....','.ppppp.','.pppppg','.pppppg','.ppppp.','..ggg..']
  };
  const palette = {p:'#ed9da9',h:'#ffe0d7',g:'#f6d28c',b:'#94c8c1'};
  let index = 0, score = 0, selected = null;

  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function button(text, className, action) {
    const el = node('button', className, text);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }
  function pixelArt(kind) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 7 7');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.classList.add('quiz-pixel-art');
    (art[kind] || art.heart).forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (!palette[pixel]) return;
        const rect = document.createElementNS(ns, 'rect');
        for (const [key, value] of Object.entries({x, y, width:1, height:1, fill:palette[pixel]}))
          rect.setAttribute(key, value);
        svg.append(rect);
      });
    });
    return svg;
  }
  function focusHeading(heading) {
    heading.tabIndex = -1;
    heading.focus();
  }
  function renderQuestion(moveFocus = false) {
    const item = questions[index];
    selected = null;
    box.replaceChildren();
    const progress = node('div', 'quiz-progress');
    progress.append(node('span', '', 'question ' + (index + 1) + ' of ' + questions.length),
      node('span', '', score + ' remembered ♡'));
    const bar = node('div', 'quiz-track');
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-label', 'Quiz progress');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', String(questions.length));
    bar.setAttribute('aria-valuenow', String(index));
    const fill = node('div', 'quiz-track-fill');
    fill.style.width = (index / questions.length * 100) + '%';
    bar.append(fill);
    const heading = node('h3', 'quiz-question', item.q);
    const headingRow = node('div', 'quiz-question-row');
    headingRow.append(pixelArt(item.art), node('span', 'quiz-chapter', item.title));
    const choices = node('div', 'quiz-choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', 'Answer choices');
    const feedback = node('div', 'quiz-feedback');
    feedback.hidden = true;
    const buttons = item.answers.map((answer, i) => {
      const b = button('', 'quiz-choice', () => answerQuestion(i));
      b.append(node('span', 'choice-key', letters[i]), node('span', 'choice-text', answer));
      choices.append(b);
      return b;
    });
    function answerQuestion(i) {
      if (selected !== null) return;
      selected = i;
      const right = i === item.correct;
      if (right) score++;
      buttons.forEach((b, n) => {
        b.disabled = true;
        if (n === item.correct) {
          b.classList.add('is-correct');
          b.append(node('span', 'choice-status', '✓ correct'));
        } else if (n === i) {
          b.classList.add('is-chosen');
          b.append(node('span', 'choice-status', 'your choice'));
        } else b.classList.add('is-muted');
      });
      bar.setAttribute('aria-valuenow', String(index + 1));
      fill.style.width = ((index + 1) / questions.length * 100) + '%';
      progress.lastChild.textContent = score + ' remembered ♡';
      feedback.hidden = false;
      feedback.classList.toggle('right', right);
      feedback.classList.toggle('wrong', !right);
      const reaction = node('div', 'quiz-reaction');
      reaction.append(pixelArt(right ? 'heart' : 'flower'));
      const feedbackTitle = node('h4', '', right
        ? "YOU REMEMBERED AAAAA!! >~< that's exactly right, amorcita."
        : "hehe, not quite baby :3 but that's okay!");
      feedbackTitle.tabIndex = -1;
      feedback.append(reaction, feedbackTitle);
      if (right) feedback.append(node('p', '', 'i love that you remember these little things about us.'));
      else feedback.append(node('p', 'correct-answer', 'the answer was: ' + item.answers[item.correct] + '. let me tell you why…'));
      feedback.append(node('p', 'quiz-explanation', item.explanation));
      const next = button(index === questions.length - 1 ? 'see our results ♡' : 'next question →', 'button quiz-next', () => {
        if (selected === null) return;
        index++;
        if (index === questions.length) renderResults();
        else renderQuestion(true);
      });
      feedback.append(next);
      feedbackTitle.focus();
    }
    box.append(progress, bar, headingRow, heading, choices, feedback);
    if (moveFocus) focusHeading(heading);
  }
  function renderResults() {
    box.replaceChildren();
    const certificate = node('div', 'quiz-certificate');
    const ornament = node('div', 'certificate-art');
    ornament.append(pixelArt('heart'), pixelArt('spark'), pixelArt('heart'));
    const title = node('h3', '', 'our little keepsake certificate');
    const points = node('p', 'certificate-score', score + ' / ' + questions.length);
    const tally = node('p', 'certificate-tally', score + ' correct · ' + (questions.length - score) + ' incorrect');
    const messages = score === 10
      ? "EXCUSE ME??? YOU KNOW US TOO WELL. AAAAA. i think you've officially earned the title of my favourite person ever. not that you needed a quiz to prove that. i love you, amorcita. ♡"
      : score >= 7
        ? "you did so well, baby!! you remembered so many of our little memories. i hope we get to make a million more together. :3"
        : score >= 4
          ? "hehe, we've still got plenty of memories to make, don't we? that's okay. we have a whole future of silly little moments ahead of us. i love youuu."
          : "HELP 😭 amorcita, we might need to make some more memories together so you can study for the next exam. just kidding!! i love you, silly. ♡";
    const message = node('p', 'certificate-message', messages);
    const link = node('a', 'button', 'back to our letter');
    link.href = '#note';
    const replay = button('play again ↻', 'quiz-replay', () => {
      index = 0; score = 0; selected = null; renderQuestion(true);
    });
    certificate.append(ornament, node('p', 'certificate-kicker', 'awarded to ' + window.GIFT.name),
      title, points, tally, message, link, replay);
    box.append(certificate);
    focusHeading(title);
  }
  if (questions.length) renderQuestion();
})();
