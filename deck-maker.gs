/**
 * TSA Creds Library – deck maker
 * Deploy as a web app (Execute as: User accessing the web app,
 * Who has access: Anyone within The Social Arm).
 * The Creds Library page opens this URL with ?plan=<encoded list of jobs>.
 * Each job: { deck: <master deck file id>, keep: [slide ids in order], title: <new file name> }
 */
function doGet(e) {
  if (!e || !e.parameter || !e.parameter.plan) {
    return page_('<h1>TSA Creds deck maker</h1><p>This is running. Make decks from the TSA Creds Library.</p>');
  }
  var jobs;
  try {
    jobs = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(pad_(e.parameter.plan))).getDataAsString());
  } catch (err) {
    return page_('<h1>Something went wrong</h1><p>The deck request couldn’t be read. Go back to the Creds Library and try again.</p>');
  }

  var made = [], problems = [];
  jobs.forEach(function (job) {
    try {
      var src = DriveApp.getFileById(job.deck);
      var copy;
      try {
        var parents = src.getParents();
        copy = parents.hasNext() ? src.makeCopy(job.title, parents.next()) : src.makeCopy(job.title);
      } catch (noFolderAccess) {
        copy = src.makeCopy(job.title); // falls back to My Drive
      }
      var pres = SlidesApp.openById(copy.getId());
      var keep = {};
      job.keep.forEach(function (id) { keep[id] = true; });
      pres.getSlides().forEach(function (s) {
        if (!keep[s.getObjectId()]) s.remove();
      });
      var missing = 0, pos = 0;
      job.keep.forEach(function (id) {
        var s = pres.getSlideById(id);
        if (s) { s.move(pos); pos++; } else { missing++; }
      });
      pres.saveAndClose();
      made.push({ title: job.title, url: copy.getUrl(), missing: missing });
    } catch (err) {
      problems.push(job.title + ': ' + err.message);
    }
  });

  var html = '<h1>' + (made.length ? 'Your deck is ready' : 'Something went wrong') + '</h1>';
  made.forEach(function (m) {
    html += '<p><a href="' + esc_(m.url) + '" target="_blank">' + esc_(m.title) + ' ↗</a>' +
      (m.missing ? '<br><small>' + m.missing + ' slide(s) were no longer in the master and were skipped.</small>' : '') + '</p>';
  });
  if (made.length > 1) html += '<p><small>You got more than one file. Open the first one and use File → Import slides to bring in the others.</small></p>';
  problems.forEach(function (p) { html += '<p class="err">' + esc_(p) + '</p>'; });
  return page_(html);
}

function pad_(s) { while (s.length % 4) s += '='; return s; }
function esc_(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function page_(body) {
  return HtmlService.createHtmlOutput(
    '<style>body{font:16px/1.5 Inter,Arial,sans-serif;color:#17195a;background:#fff6fa;padding:40px;max-width:640px}' +
    'h1{font-size:26px}a{color:#ff4f9a;font-weight:600}.err{color:#b00020}</style>' + body
  ).setTitle('TSA Creds deck maker');
}
