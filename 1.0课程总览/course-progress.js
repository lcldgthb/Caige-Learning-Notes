(function (root) {
  'use strict';
  const MASTER_NAME = '2612月为止课程清单日常更新版.md';
  function cells(line) { return line.split(/(?<!\\)\|/).slice(1, -1).map(value => value.trim()); }
  function unescape(value) { return value.replace(/\\([|_*<>\[\]`\\])/g, '$1'); }
  function row(values) { return '| ' + values.join(' | ') + ' |'; }
  function parse(text) {
    const lines = text.split(/\r?\n/);
    const lessons = new Map();
    const courses = new Map();
    const modules = new Map();
    let area = '', course = '', module = '', index = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.startsWith('## ')) area = line.slice(3).trim();
      if (area === '全部课程' && /^\| K\d+ /.test(line)) {
        const values = cells(line); courses.set(values[0], { line: i, values });
      }
      if (area === '研发系统课分项' && /^\| S\d+ /.test(line)) {
        const values = cells(line); modules.set(values[0], { line: i, values });
      }
      if (area !== '逐课明细') continue;
      const courseHeading = line.match(/^### (K\d+) /);
      if (courseHeading) { course = courseHeading[1]; module = ''; index = 0; }
      const moduleHeading = line.match(/^#### (S\d+) /);
      if (moduleHeading) module = moduleHeading[1];
      if (course && /^\| \d/.test(line)) {
        const values = cells(line);
        if (values.length !== 6) throw new Error('主表逐课字段格式已改变，请先更新页面。');
        const uid = course + ':' + index++;
        lessons.set(uid, { uid, line: i, values, course, module: course === 'K1' ? module : '' });
      }
    }
    if (courses.size !== 51 || lessons.size !== 8315 || modules.size !== 22) throw new Error('所选文件与当前课程目录不一致，请选择唯一课程主表。');
    return { text, lines, lessons, courses, modules, newline: text.includes('\r\n') ? '\r\n' : '\n' };
  }
  function completed(lessons) { return lessons.filter(lesson => lesson.values[4] === '已学完').length; }
  function update(text, changes) {
    const doc = parse(text);
    const changedCourses = new Set(), changedModules = new Set();
    const undo = [];
    for (const change of changes) {
      const lesson = doc.lessons.get(change.uid);
      if (!lesson || unescape(lesson.values[1]) !== change.title) throw new Error('课时标题或位置已改变，请重新载入主表。');
      if (change.expected && (lesson.values[4] !== change.expected.status || lesson.values[5] !== change.expected.finished)) throw new Error('这节课已被其他更新修改，请重新载入后再操作。');
      if (change.status !== '已学完' && !change.restore) throw new Error('仅支持标记学习完成或撤销本次操作。');
      if (!change.restore && lesson.values[4] === '已学完') continue;
      if (change.finished && !/^\d{4}-\d{2}-\d{2}$/.test(change.finished)) throw new Error('完成日期格式不正确。');
      undo.push({ uid: lesson.uid, title: change.title, status: lesson.values[4], finished: lesson.values[5], expected: { status: change.status, finished: change.finished }, restore: true });
      lesson.values[4] = change.status;
      lesson.values[5] = change.finished;
      doc.lines[lesson.line] = row(lesson.values);
      changedCourses.add(lesson.course);
      if (lesson.module) changedModules.add(lesson.module);
    }
    const allLessons = [...doc.lessons.values()];
    function aggregate(record, list, isModule) {
      const done = completed(list), count = list.length;
      const stateIndex = 3, finishedIndex = 4;
      record.values[stateIndex] = done === count ? '已学完' : done > 0 ? '学习中' : '';
      if (!isModule && done > 0 && done < count) record.values[stateIndex] += ' · ' + done + '/' + count;
      const dates = list.map(lesson => lesson.values[5]).filter(date => /^\d{4}-\d{2}-\d{2}$/.test(date)).sort();
      record.values[finishedIndex] = done === count && dates.length === count ? dates[dates.length - 1] : '';
      if (isModule) record.values[5] = done + ' / ' + count;
      doc.lines[record.line] = row(record.values);
    }
    for (const id of changedModules) aggregate(doc.modules.get(id), allLessons.filter(lesson => lesson.module === id), true);
    for (const id of changedCourses) {
      const record = doc.courses.get(id);
      if (id === 'K7') {
        const count = completed(allLessons.filter(lesson => lesson.course === id));
        if (count < 232 && /历史/.test(record.values[3])) {
          record.values[3] = '学习中 · 历史 58/232 · 逐课确认 ' + count + '/232';
          doc.lines[record.line] = row(record.values);
          continue;
        }
      }
      aggregate(record, allLessons.filter(lesson => lesson.course === id), false);
    }
    // 撤销恢复原有汇总字段，同时保留他人对其他课时的新进度。
    for (const change of changes.filter(change => change.restore && change.summaryBefore)) {
      for (const before of change.summaryBefore) {
        const record = before.id.startsWith('K') ? doc.courses.get(before.id) : doc.modules.get(before.id);
        const list = allLessons.filter(lesson => before.id.startsWith('K') ? lesson.course === before.id : lesson.module === before.id);
        if (completed(list) === before.done) { record.values = [...before.values]; doc.lines[record.line] = row(record.values); }
      }
    }
    const systemDone = completed(allLessons.filter(lesson => lesson.course === 'K1'));
    for (let i = 0; i < doc.lines.length; i++) {
      if (doc.lines[i].startsWith('截至 2026-12-08，平台清单共')) doc.lines[i] = doc.lines[i].replace(/已确认学完 \*\*\d+ 节\*\*/, '已确认学完 **' + systemDone + ' 节**');
      if (doc.lines[i] === '> [!success] 已学完的模块' && doc.lines[i+1]?.startsWith('> ')) {
        const doneModules = [...doc.modules.entries()].filter(([id]) => {
          const list = allLessons.filter(lesson => lesson.module === id);
          return list.length > 0 && completed(list) === list.length;
        });
        doc.lines[i+1] = '> ' + doneModules.map(([id, record]) => {
          const label = unescape(record.values[1]).replace(/^\[\[.*?\|(.+)\]\]$/, '$1');
          const list = allLessons.filter(lesson => lesson.module === id);
          return label + ' ' + list.length + '/' + list.length;
        }).join(' · ');
      }
      if (doc.lines[i] === '> [!info] 当前学习位置' && doc.lines[i+1]?.startsWith('> ')) {
        const cpp = allLessons.filter(lesson => lesson.module === 'S5'), linux = allLessons.filter(lesson => lesson.module === 'S14');
        const current = linux.find(lesson => lesson.values[4] === '学习中');
        doc.lines[i+1] = '> C++ 主线已确认学完 ' + completed(cpp) + '/37 课，Linux 主线已确认学完 ' + completed(linux) + '/77 课。' + (current ? '正在学第 ' + current.values[0] + ' 课《' + unescape(current.values[1]).replace(/^\d{4}[-_]\d{2}[-_]\d{2}[-_]*/, '') + '》。' : '') + '算法保留历史汇总，逐课状态按实际完成记录更新。';
      }
    }
    if (changes.length && undo.length) {
      const prior = parse(text);
      for (const item of undo) {
        const lesson = prior.lessons.get(item.uid);
        item.summaryBefore = [lesson.course, lesson.module].filter(Boolean).map(id => {
          const record = id.startsWith('K') ? prior.courses.get(id) : prior.modules.get(id);
          const list = [...prior.lessons.values()].filter(value => id.startsWith('K') ? value.course === id : value.module === id);
          return { id, values: [...record.values], done: completed(list) };
        });
      }
    }
    if (undo.length) {
      if (!doc.lines.includes('## 进度更新记录')) doc.lines.push('', '## 进度更新记录', '', '| 记录日期 | 课时编号 | 课时标题 | 操作 | 来源 | 学习日期 |', '| --- | --- | --- | --- | --- | --- |');
      for (const change of changes) {
        if (!undo.some(item => item.uid === change.uid)) continue;
        const lesson = doc.lessons.get(change.uid);
        const source = (change.source || '手动标记').replace(/[\r\n]/g, ' ').replace(/\|/g, '\\|');
        doc.lines.push(row([change.recordedDate || change.finished || new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Shanghai'}).format(new Date()), change.uid, lesson.values[1], change.restore ? '撤销标记' : '已学完', source, change.finished]));
      }
    }
    const result = doc.lines.join(doc.newline);
    parse(result);
    return { text: result, undo, changed: undo.length };
  }
  function derive(text, snapshot) {
    const doc = parse(text);
    const output = JSON.parse(JSON.stringify(snapshot));
    for (const course of output.courses) {
      const meta = doc.courses.get(course.id);
      course.status = meta.values[3]; course.finished = meta.values[4]; course.duration = meta.values[2];
      for (let i = 0; i < course.lessons.length; i++) {
        const record = doc.lessons.get(course.id + ':' + i), lesson = course.lessons[i];
        if (!record || unescape(record.values[1]) !== lesson.title) throw new Error('课程目录已调整，需要重新生成页面目录。');
        lesson.uid = record.uid; lesson.duration = record.values[3]; lesson.status = record.values[4]; lesson.finished = record.values[5];
      }
      const count = course.lessons.filter(lesson => lesson.status === '已学完').length;
      course.confirmedDone = count;
      course.historical = course.id === 'K7' && /历史/.test(meta.values[3]);
      course.done = course.historical ? Math.max(58, count) : count || (course.id === 'K1' || course.status === '未学习' ? 0 : null);
    }
    const system = output.courses.find(course => course.id === 'K1');
    const pool = new Map(system.lessons.map(lesson => [[lesson.number, lesson.title, lesson.chapter].join('\u0000'), lesson]));
    for (const module of output.modules) {
      const meta = doc.modules.get(module.id);
      module.status = meta.values[3]; module.finished = meta.values[4]; module.duration = meta.values[2];
      module.lessons = module.lessons.map(lesson => {
        const match = pool.get([lesson.number, lesson.title, lesson.chapter].join('\u0000'));
        if (!match) throw new Error('系统课分项与主表目录不一致。');
        return match;
      });
      const count = module.lessons.filter(lesson => lesson.status === '已学完').length;
      module.done = count || (/^0\s*\//.test(meta.values[5]) ? 0 : null);
    }
    output.totalCompleted = output.courses.reduce((sum, course) => sum + course.confirmedDone, 0);
    output.baseRecords = output.baseRecords || output.records;
    const records = new Map(output.baseRecords.map(record => [record.date, { date: record.date, items: [...record.items] }]));
    const latestEvents = new Map();
    const auditStart = doc.lines.indexOf('## 进度更新记录');
    if (auditStart >= 0) {
      for (const line of doc.lines.slice(auditStart+1)) {
        if (!/^\| \d{4}-/.test(line)) continue;
        const values = cells(line);
        if (values.length === 6) latestEvents.set(values[1], values);
      }
    }
    for (const event of latestEvents.values()) {
      const date = event[3] === '已学完' ? event[5] || event[0] : event[0];
      const record = records.get(date) || { date, items: [], generated: true };
      const item = unescape(event[2]) + ' · ' + event[3];
      if (!record.items.includes(item)) record.items.push(item);
      records.set(date, record);
    }
    output.records = [...records.values()].sort((a,b) => b.date.localeCompare(a.date));
    output.snapshot = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
    return output;
  }
  const api = { MASTER_NAME, parse, update, derive };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CourseProgress = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
