/* shell.js — simulador de bash para practicar: sistema de ficheros con permisos, enlaces,
   umask, redirecciones, tuberías, comodines, apt/dpkg y cuentas de usuario y grupo
   (useradd, usermod, userdel, passwd, chage, groupadd, groupmod, groupdel, gpasswd, su, sudo). */
(function (G) {
'use strict';
const USERS = { root: { uid: 0, gid: 0, home: '/root' }, alumno: { uid: 1000, gid: 1000, home: '/home/alumno' }, alumno2: { uid: 1001, gid: 1001, home: '/home/alumno2' } };
const UNAME = { 0: 'root', 1000: 'alumno', 1001: 'alumno2' };
const GNAME = { 0: 'root', 1000: 'alumno', 1001: 'alumno2', 5: 'tty', 6: 'disk' };
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const PASSWD_OLD = 'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\nbin:x:2:2:bin:/bin:/usr/sbin/nologin\nsys:x:3:3:sys:/dev:/usr/sbin/nologin\nsync:x:4:65534:sync:/bin:/bin/sync\nalumno:x:1000:1000:Alumno,,,:/home/alumno:/bin/bash\nalumno2:x:1001:1001:Alumno2,,,:/home/alumno2:/bin/bash\n';
const LOGINDEFS = "#\n# /etc/login.defs - Configuration control definitions for the login package.\n#\nMAIL_DIR        /var/mail\n#\n# Password aging controls:\n#\n#\tPASS_MAX_DAYS\tMaximum number of days a password may be used.\n#\tPASS_MIN_DAYS\tMinimum number of days allowed between password changes.\n#\tPASS_WARN_AGE\tNumber of days warning given before a password expires.\n#\nPASS_MAX_DAYS\t99999\nPASS_MIN_DAYS\t0\nPASS_WARN_AGE\t7\n#\n# Min/max values for automatic uid selection in useradd(8)\n#\nUID_MIN\t\t\t 1000\nUID_MAX\t\t\t60000\n# System accounts\n#SYS_UID_MIN\t\t  100\n#SYS_UID_MAX\t\t  999\n#\n# Min/max values for automatic gid selection in groupadd(8)\n#\nGID_MIN\t\t\t 1000\nGID_MAX\t\t\t60000\n# System accounts\n#SYS_GID_MIN\t\t  100\n#SYS_GID_MAX\t\t  999\n#\nUMASK\t\t022\nHOME_MODE\t0750\nUSERGROUPS_ENAB yes\nENCRYPT_METHOD YESCRYPT\n";
const DEFUSERADD = "# Default values for useradd(8)\n#\n# The SHELL variable specifies the default login shell on your\n# system.\n# Similar to DSHELL in adduser. However, we use \"sh\" here because\n# useradd is a low level utility and should be as general\n# as possible\nSHELL=/bin/sh\n#\n# The default group for users\n# 100=users on Debian systems\n# Same as USERS_GID in adduser\n# This argument is used when the -n flag is specified.\n# The default behavior (when -n and -g are not specified) is to create a\n# primary user group with the same name as the user being added to the\n# system.\n# GROUP=100\n#\n# The default home directory. Same as DHOME for adduser\n# HOME=/home\n#\n# The number of days after a password expires until the account\n# is permanently disabled\n# INACTIVE=-1\n#\n# The default expire date\n# EXPIRE=\n#\n# The SKEL variable specifies the directory containing \"skeletal\" user\n# files; in other words, files such as a sample .profile that will be\n# copied to the new user's home directory when it is created.\n# SKEL=/etc/skel\n#\n# Defines whether the mail spool should be created while\n# creating the account\n# CREATE_MAIL_SPOOL=no\n";
const SHELLS = "# /etc/shells: valid login shells\n/bin/sh\n/usr/bin/sh\n/bin/bash\n/usr/bin/bash\n/bin/rbash\n/usr/bin/rbash\n/usr/bin/dash\n";
const SUDOERS = "#\n# This file MUST be edited with the 'visudo' command as root.\n#\n# Please consider adding local content in /etc/sudoers.d/ instead of\n# directly modifying this file.\n#\n# See the man page for details on how to write a sudoers file.\n#\nDefaults\tenv_reset\nDefaults\tmail_badpass\nDefaults\tsecure_path=\"/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin\"\nDefaults\tuse_pty\n\n# Host alias specification\n\n# User alias specification\n\n# Cmnd alias specification\n\n# User privilege specification\nroot\tALL=(ALL:ALL) ALL\n\n# Members of the admin group may gain root privileges\n%admin ALL=(ALL) ALL\n\n# Allow members of group sudo to execute any command\n%sudo\tALL=(ALL:ALL) ALL\n\n# See sudoers(5) for more information on \"@include\" directives:\n\n@includedir /etc/sudoers.d\n";
const SOURCES = 'Types: deb\nURIs: http://archive.ubuntu.com/ubuntu/\nSuites: noble noble-updates noble-backports\nComponents: main universe restricted multiverse\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n\nTypes: deb\nURIs: http://security.ubuntu.com/ubuntu/\nSuites: noble-security\nComponents: main universe restricted multiverse\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n';

function P(name, ver, sec, desc, o) { return Object.assign({ name, ver, arch: 'amd64', sec, desc, deps: [], conf: [], files: [], cmds: [], size: 500, st: 'un', auto: false, home: '', rec: [] }, o); }
const PKGS0 = [
  P('bash', '5.2.21-2ubuntu4', 'shells', 'GNU Bourne Again SHell', { st: 'ii', size: 1864, home: 'http://tiswww.case.edu/php/chet/bash/bashtop.html' }),
  P('apt', '2.8.3', 'admin', 'commandline package manager', { st: 'ii', size: 4156 }),
  P('adduser', '3.137ubuntu1', 'admin', 'add and remove users and groups', { st: 'ii', arch: 'all', size: 612 }),
  P('base-files', '13ubuntu10.5', 'admin', 'Debian base system miscellaneous files', { st: 'ii', size: 392 }),
  P('coreutils', '9.4-3ubuntu6', 'utils', 'GNU core utilities', { st: 'ii', size: 7136 }),
  P('libc6', '2.39-0ubuntu8.9', 'libs', 'GNU C Library: Shared libraries', { st: 'ii', size: 13232 }),
  P('libbz2-1.0', '1.0.8-5.1', 'libs', 'high-quality block-sorting file compressor library - runtime', { st: 'ii', size: 108 }),
  P('bzip2', '1.0.8-5.1', 'utils', 'high-quality block-sorting file compressor - utilities', { size: 108, deps: ['libbz2-1.0', 'libc6'], cmds: ['bzip2', 'bunzip2', 'bzcat'], home: 'https://sourceware.org/bzip2/', files: ['/usr/bin/bzip2', '/usr/bin/bunzip2', '/usr/bin/bzcat', '/usr/share/doc/bzip2/copyright', '/usr/share/man/man1/bzip2.1.gz'] }),
  P('man-db', '2.12.0-4build2', 'doc', 'tools for reading manual pages', { st: 'ii', size: 2780 }),
  P('zip', '3.0-13ubuntu0.2', 'utils', 'Archiver for .zip files', { st: 'ii', size: 536, deps: ['libbz2-1.0', 'libc6'], rec: ['unzip'], cmds: ['zip'], home: 'https://infozip.sourceforge.net/Zip.html',
    files: ['/usr/bin/zip', '/usr/bin/zipcloak', '/usr/bin/zipnote', '/usr/bin/zipsplit', '/usr/share/doc/zip/TODO', '/usr/share/doc/zip/WHATSNEW', '/usr/share/doc/zip/changelog.Debian.gz', '/usr/share/doc/zip/copyright', '/usr/share/man/man1/zip.1.gz', '/usr/share/man/man1/zipcloak.1.gz'] }),
  P('unzip', '6.0-28ubuntu4', 'utils', 'De-archiver for .zip files', { st: 'ii', size: 384, cmds: ['unzip'], files: ['/usr/bin/unzip', '/usr/share/man/man1/unzip.1.gz'] }),
  P('zsh-common', '5.9-6ubuntu2', 'shells', 'architecture independent files for Zsh', { arch: 'all', size: 15880, conf: ['/etc/zsh/zshrc', '/etc/zsh/zshenv'], files: ['/etc/zsh/zshrc', '/etc/zsh/zshenv', '/usr/share/zsh/functions'] }),
  P('zsh', '5.9-6ubuntu2', 'shells', 'shell with lots of features', { size: 2392, deps: ['zsh-common', 'libc6'], cmds: ['zsh', 'zsh5'], home: 'https://www.zsh.org/',
    files: ['/usr/bin/zsh', '/usr/bin/zsh5', '/usr/share/doc/zsh/copyright', '/usr/share/man/man1/zsh.1.gz'] }),
  P('nmap-common', '7.94+git20230807.3be01efb1+dfsg-3build2', 'universe/net', 'Architecture independent files for nmap', { arch: 'all', size: 22000, files: ['/usr/share/nmap/nmap-services'] }),
  P('libpcap0.8t64', '1.10.4-4.1ubuntu3', 'libs', 'system interface for user-level packet capture', { size: 400 }),
  P('liblua5.4-0', '5.4.6-3build2', 'universe/libs', 'Shared library for the Lua interpreter version 5.4', { size: 450 }),
  P('nmap', '7.94+git20230807.3be01efb1+dfsg-3build2', 'universe/net', 'The Network Mapper', { size: 4169, deps: ['nmap-common', 'libpcap0.8t64', 'liblua5.4-0'], cmds: ['nmap'], home: 'https://nmap.org/', files: ['/usr/bin/nmap', '/usr/share/man/man1/nmap.1.gz'] }),
  P('tree', '2.1.1-2ubuntu3', 'universe/utils', 'displays an indented directory tree, in color', { size: 120, cmds: ['tree'], home: 'https://oldmanprogrammer.net/source.php?dir=projects/tree', files: ['/usr/bin/tree', '/usr/share/doc/tree/README.gz', '/usr/share/man/man1/tree.1.gz'] }),
  P('curl', '8.5.0-2ubuntu10.6', 'web', 'command line tool for transferring data with URL syntax', { size: 534, cmds: ['curl'], home: 'https://curl.se', files: ['/usr/bin/curl', '/usr/share/man/man1/curl.1.gz'] }),
  P('bat', '0.24.0-1build1', 'universe/utils', 'cat(1) clone with syntax highlighting and git integration', { size: 4580, cmds: ['batcat'], home: 'https://github.com/sharkdp/bat', files: ['/usr/bin/batcat', '/usr/share/man/man1/batcat.1.gz'] }),
  P('neofetch', '7.1.0-4', 'universe/utils', 'Shows Linux System Information with Distribution Logo', { arch: 'all', size: 360, cmds: ['neofetch'], home: 'https://github.com/dylanaraps/neofetch', files: ['/usr/bin/neofetch'] }),
  P('cowsay', '3.03+dfsg2-8', 'universe/games', 'configurable talking cow', { arch: 'all', size: 93, cmds: ['cowsay'], home: 'https://github.com/tnalpgge/rank-amateur-cowsay', files: ['/usr/games/cowsay'] }),
  P('sl', '5.02-1', 'universe/games', 'Correct you if you type sl by mistake', { size: 50, cmds: ['sl'], files: ['/usr/games/sl'] }),
  P('asciiquarium', '1.1-3', 'universe/games', 'ASCII art aquarium animation', { arch: 'all', size: 60, cmds: ['asciiquarium'], files: ['/usr/games/asciiquarium'] }),
  P('tcsh', '6.24.10-4build1', 'universe/shells', 'TENEX C Shell, an enhanced version of Berkeley csh', { size: 1124, cmds: ['tcsh'], home: 'https://www.tcsh.org/', files: ['/usr/bin/tcsh', '/usr/share/man/man1/tcsh.1.gz'] }),
  P('finger', '0.17-17.1build1', 'universe/net', 'user information lookup program', { size: 56, cmds: ['finger'], files: ['/usr/bin/finger', '/usr/share/man/man1/finger.1.gz'] }),
  P('pwgen', '2.08-2build2', 'universe/admin', 'Automatic Password generation', { size: 48, cmds: ['pwgen'], files: ['/usr/bin/pwgen', '/usr/share/man/man1/pwgen.1.gz'] }),
  P('fortune-mod', '1:1.99.1-7.3build1', 'universe/games', 'provides fortune cookies on demand', { size: 90, cmds: ['fortune'], files: ['/usr/games/fortune'] })
];

let LASTT = 0; function tick() { let t = Date.now(); if (t <= LASTT) t = LASTT + 1; LASTT = t; return new Date(t); }
function FS() { this.ino = {}; this.next = 2; this.root = this.node('d', 0o755, 0, 0); this.root.parent = this.root.n; }
FS.prototype.node = function (t, mode, uid, gid) {
  const n = { n: this.next++, t, mode, uid, gid, links: 0, mtime: tick() };
  if (t === 'd') n.ent = new Map(); if (t === 'f') n.data = ''; this.ino[n.n] = n; return n;
};
FS.prototype.link = function (dir, name, n) { dir.ent.set(name, n.n); if (n.t === 'd') n.parent = dir.n; else n.links++; this.ino[n.n] = n; dir.mtime = tick(); };
FS.prototype.unlink = function (dir, name) { const n = this.ino[dir.ent.get(name)]; dir.ent.delete(name); if (n && n.t !== 'd') { n.links--; if (n.links <= 0) delete this.ino[n.n]; } dir.mtime = tick(); };

function Shell(opts) {
  opts = opts || {};
  this.fs = new FS(); this.host = 'so-lab01'; this.upg = []; this.user = 'alumno'; this.umask = 0o002; this.hist = []; this.cmdLog = []; this.lastOut = ''; this.updated = false; this.sudoAsked = false; this.userStack = [];
  this.pkgs = {}; PKGS0.forEach(p => { this.pkgs[p.name] = JSON.parse(JSON.stringify(p)); });
  this.acc = newAcc(); this.egid = null; this.syncAcc();
  this._as(0, () => this._base());
  this.syncAcc();
  this.cwd = '/home/alumno';
  if (opts.setup) this.setup(opts.setup);
}
const S = Shell.prototype;
S._as = function (uid, fn) { const u = this.user; this.user = this.UN[uid]; try { return fn(); } finally { this.user = u; } };
S._base = function () {
  const f = this.fs, R = f.root;
  const D = (parent, name, mode, uid, gid) => { const n = f.node('d', mode, uid || 0, gid || 0); f.link(parent, name, n); return n; };
  const F = (parent, name, mode, data, uid, gid) => { const n = f.node('f', mode, uid || 0, gid || 0); n.data = data || ''; f.link(parent, name, n); return n; };
  const usr = D(R, 'usr', 0o755); const ubin = D(usr, 'bin', 0o755);
  ['ls', 'cat', 'cp', 'mv', 'rm', 'mkdir', 'chmod', 'chown', 'chgrp', 'ln', 'echo', 'grep', 'sort', 'wc', 'head', 'tail', 'find', 'tar', 'whoami', 'id', 'groups', 'who', 'bash', 'sh', 'dash', 'rbash', 'false', 'true', 'sync'].forEach(c => F(ubin, c, 0o755, '\x7fELF'));
  [['passwd', 0o4755, 0], ['su', 0o4755, 0], ['sudo', 0o4755, 0], ['newgrp', 0o4755, 0], ['gpasswd', 0o4755, 0], ['chage', 0o2755, 42]].forEach(c => F(ubin, c[0], c[1], '\x7fELF', 0, c[2]));
  const usbin = D(usr, 'sbin', 0o755); ['useradd', 'usermod', 'userdel', 'groupadd', 'groupmod', 'groupdel', 'adduser', 'deluser', 'nologin', 'visudo', 'chpasswd'].forEach(c => F(usbin, c, 0o755, '\x7fELF'));
  const sbl = f.node('l', 0o777, 0, 0); sbl.target = 'usr/sbin'; f.link(R, 'sbin', sbl);
  D(usr, 'include', 0o755); D(usr, 'lib', 0o755); D(usr, 'src', 0o755); D(usr, 'games', 0o755);
  const share = D(usr, 'share', 0o755); D(share, 'man', 0o755); D(share, 'doc', 0o755);
  const bl = f.node('l', 0o777, 0, 0); bl.target = 'usr/bin'; f.link(R, 'bin', bl);
  const boot = D(R, 'boot', 0o755); F(boot, 'vmlinuz-6.14.0-32-generic', 0o600, 'kernel');
  const dev = D(R, 'dev', 0o755);
  [['tty', 'c', 0o666, 0, 5], ['tty0', 'c', 0o620, 0, 5], ['null', 'c', 0o666, 0, 0], ['sda', 'b', 0o660, 0, 6], ['sda1', 'b', 0o660, 0, 6], ['sda2', 'b', 0o660, 0, 6]].forEach(d => { const n = f.node(d[1], d[2], d[3], d[4]); f.link(dev, d[0], n); });
  const etc = D(R, 'etc', 0o755);
  this._accF = { passwd: F(etc, 'passwd', 0o644, ''), group: F(etc, 'group', 0o644, ''), shadow: F(etc, 'shadow', 0o640, '', 0, 42), gshadow: F(etc, 'gshadow', 0o640, '', 0, 42) };
  F(etc, 'login.defs', 0o644, LOGINDEFS); F(D(etc, 'default', 0o755), 'useradd', 0o644, DEFUSERADD); F(etc, 'shells', 0o644, SHELLS); F(etc, 'sudoers', 0o440, SUDOERS);
  F(D(etc, 'sudoers.d', 0o750), 'README', 0o440, '#\n# The default /etc/sudoers file created on installation of the\n# sudo package now includes the directive:\n#\n#\t@includedir /etc/sudoers.d\n#\n');
  const skel = D(etc, 'skel', 0o755); F(skel, '.bash_logout', 0o644, '# ~/.bash_logout: executed by bash(1) when login shell exits.\n'); F(skel, '.bashrc', 0o644, "# ~/.bashrc: executed by bash(1) for non-login shells.\nalias ll='ls -alF'\n"); F(skel, '.profile', 0o644, '# ~/.profile: executed by the command interpreter for login shells.\n# This file is not read by bash(1), if ~/.bash_profile or ~/.bash_login exists.\n');
  const apt = D(etc, 'apt', 0o755); F(apt, 'sources.list', 0o644, '# Ubuntu sources have moved to the /etc/apt/sources.list.d/ubuntu.sources\n# file, which uses the deb822 format.\n'); const sld = D(apt, 'sources.list.d', 0o755); F(sld, 'ubuntu.sources', 0o644, SOURCES);
  const home = D(R, 'home', 0o755);
  const ha = D(home, 'alumno', 0o750, 1000, 1000); D(ha, 'Documentos', 0o755, 1000, 1000); D(ha, 'Descargas', 0o755, 1000, 1000);
  F(ha, '.bashrc', 0o644, '# ~/.bashrc\n', 1000, 1000);
  D(home, 'alumno2', 0o750, 1001, 1001);
  D(R, 'lib', 0o755); D(R, 'lost+found', 0o700); D(R, 'mnt', 0o755); D(R, 'media', 0o755); D(R, 'opt', 0o755); D(R, 'proc', 0o555); D(R, 'root', 0o700); D(R, 'sys', 0o555);
  D(R, 'tmp', 0o1777);
  const v = D(R, 'var', 0o755); D(v, 'log', 0o755); D(v, 'mail', 0o2775, 0, 8); D(v, 'tmp', 0o1777);
  const vc = D(v, 'cache', 0o755); const va = D(vc, 'apt', 0o755); D(va, 'archives', 0o755);
  const vl = D(v, 'lib', 0o755); const vd = D(vl, 'dpkg', 0o755); F(vd, 'status', 0o644, 'Package: bash\nStatus: install ok installed\n');
};
/* setup: {cwd, umask, user, mk:[[ruta,'d'|'f'|'l'|'h', modo, contenido|destino]], owner:[[ruta,uid,gid]], pkgs:{nombre:'ii'|'rc'|'un'}, updated} */
S.setup = function (s) {
  if (s.run) { this._as(0, () => s.run.forEach(c => this.run(c))); this.hist = []; this.cmdLog = []; this.lastOut = ''; }
  if (s.mk) this._as(1000, () => s.mk.forEach(m => {
    const p = this.abs(m[0]); const r = this._as(0, () => this.parentOf(p)); if (r.err) return;
    if (m[1] === 'd') { this._mkdir(r.dir, r.name, m[2] != null ? m[2] : 0o755); }
    else if (m[1] === 'l') { const n = this.fs.node('l', 0o777, 1000, 1000); n.target = m[3] != null ? m[3] : m[2]; this.fs.link(r.dir, r.name, n); }
    else if (m[1] === 'h') { const t = this._as(0, () => this.resolve(this.abs(m[2]))); if (t.node) this.fs.link(r.dir, r.name, t.node); }
    else { const n = this.fs.node('f', m[2] != null ? m[2] : 0o664, 1000, 1000); n.data = m[3] || ''; this.fs.link(r.dir, r.name, n); }
  }));
  // dates: [[ruta, 'AAAA-MM-DD hh:mm']] fecha de modificación tras crear los ficheros (P09: -nt, ls --full-time)
  if (s.dates) s.dates.forEach(([p, d]) => { const r = this._as(0, () => this.resolve(this.abs(p))); if (r.node) r.node.mtime = new Date(String(d).replace(' ', 'T')); });
  if (s.owner) s.owner.forEach(o => { const r = this._as(0, () => this.resolve(this.abs(o[0]), false)); if (r.node) { const g2 = o[2] != null ? o[2] : o[1]; r.node.uid = typeof o[1] === 'string' ? (this.uget(o[1]) || {}).uid : o[1]; r.node.gid = typeof g2 === 'string' ? (this.gget(g2) || {}).gid : g2; } });
  if (s.modes) s.modes.forEach(o => { const r = this._as(0, () => this.resolve(this.abs(o[0]))); if (r.node) r.node.mode = o[1]; });
  if (s.pkgs) Object.keys(s.pkgs).forEach(k => { if (this.pkgs[k]) this.pkgs[k].st = s.pkgs[k]; });
  if (s.auto) s.auto.forEach(k => { if (this.pkgs[k]) this.pkgs[k].auto = true; });
  if (s.umask != null) this.umask = typeof s.umask === 'string' ? parseInt(s.umask, 8) : s.umask;
  if (s.user) this.user = s.user;
  if (s.updated) this.updated = true;
  if (s.host) this.host = s.host;
  if (s.upg) this.upg = UPG.slice(0, s.upg);
  if (s.ga) this._gaIso();
  this.cwd = s.cwd ? this.abs(s.cwd) : this.U[this.user].home;
};

/* P01: CD de las guest additions que el invitado monta en /media/<usuario>/VBox_GAs_7.1.12 (solo lectura) */
const GAV = '7.1.12';
const UPG = [['gnome-shell', '46.0-0ubuntu6~24.04.13'], ['linux-firmware', '20240318.git3b128b60-0ubuntu2.17'], ['snapd', '2.68.5+ubuntu24.04.1'], ['tzdata', '2025b-0ubuntu0.24.04.1'], ['openssl', '3.0.13-0ubuntu3.6'], ['libssl3t64', '3.0.13-0ubuntu3.6'], ['python3-apt', '2.7.7ubuntu5'], ['ubuntu-drivers-common', '1:0.9.7.6ubuntu3.2'], ['nautilus', '1:46.4-0ubuntu0.3'], ['gnome-terminal', '3.52.0-1ubuntu2.1'], ['systemd', '255.4-1ubuntu8.10'], ['libsystemd0', '255.4-1ubuntu8.10']];
S._gaIso = function () {
  const nm = this.user, u = this.uget(nm) || { uid: 1000, gid: 1000 }; const f = this.fs;
  this._as(0, () => { const med = this.resolve('/media').node; let mu = med.ent.has(nm) ? f.ino[med.ent.get(nm)] : null;
    if (!mu) { mu = f.node('d', 0o755, 0, 0); f.link(med, nm, mu); }
    const cd = f.node('d', 0o555, u.uid, u.gid); f.link(mu, 'VBox_GAs_' + GAV, cd);
    const F = (nm, mode, data) => { const n = f.node('f', mode, u.uid, u.gid); n.data = data || ''; f.link(cd, nm, n); };
    ['cert', 'NT3x', 'OS2'].forEach(d => f.link(cd, d, f.node('d', 0o555, u.uid, u.gid)));
    F('AUTORUN.INF', 0o444); F('autorun.sh', 0o555, '#!/bin/sh\n'); F('runasroot.sh', 0o555, '#!/bin/sh\n'); F('TRANS.TBL', 0o444);
    F('VBoxDarwinAdditions.pkg', 0o444); F('VBoxLinuxAdditions.run', 0o555, '\x7fGA'); F('VBoxLinuxAdditions-arm64.run', 0o555, '\x7fGA');
    F('VBoxSolarisAdditions.pkg', 0o444); F('VBoxWindowsAdditions.exe', 0o444); F('VBoxWindowsAdditions-amd64.exe', 0o444); F('VBoxWindowsAdditions-x86.exe', 0o444); });
};
S.gaRun = function (nm) {
  const ver = 'Verifying archive integrity...  100%   MD5 checksums are OK. All good.\n', head = ver + 'Uncompressing VirtualBox ' + GAV + ' Guest Additions for Linux  100%  \n';
  if (/arm64/.test(nm)) return { o: '', e: 'bash: ./' + nm + ': no se puede ejecutar el fichero binario: Formato de ejecutable incorrecto\n', c: 126 };
  if (this.U[this.user].uid !== 0) return { o: head + 'This program must be run with administrator privileges.  Aborting.\n', e: '', c: 1 };
  if (!this.pkgs.bzip2 || this.pkgs.bzip2.st[1] !== 'i') { const o = ver + 'Uncompressing VirtualBox ' + GAV + ' Guest Additions for Linux\n', e = './' + nm + ': línea 431: bzip2: orden no encontrada\nError in decompression.\n'; return { o, e, mix: o + e, c: 1 }; }
  this.gaDone = true;
  this._as(0, () => { C.mkdir.call(this, ['-p', '/opt/VBoxGuestAdditions-' + GAV + '/bin']); const lg = this.openW('/var/log/vboxadd-setup.log', false); if (lg.node) lg.node.data = 'Building the main Guest Additions ' + GAV + ' module for kernel 6.8.0-45-generic.\n'; });
  const V = 'VirtualBox Guest Additions: ';
  return ok(head + 'VirtualBox Guest Additions installer\n' + V + 'Starting.\n' + V + 'Setting up modules\n' + V + 'Building the VirtualBox Guest Additions kernel\nmodules.  This may take a while.\n' + V + 'To build modules for other installed kernels, run\n' + V + '  /sbin/rcvboxadd quicksetup <version>\n' + V + 'or\n' + V + '  /sbin/rcvboxadd quicksetup all\n' + V + 'Building the modules for kernel 6.8.0-45-generic.\n' + V + 'reloading kernel modules and services\n' + V + 'kernel modules and services were not reloaded\nThe log file /var/log/vboxadd-setup.log may contain further information.\n');
};
S.home = function () { return this.U[this.user].home; };
S.abs = function (p) {
  if (p === '~' || p.startsWith('~/')) p = this.home() + p.slice(1);
  if (!p.startsWith('/')) p = (this.cwd === '/' ? '' : this.cwd) + '/' + p;
  return p;
};
S.can = function (n, op) {
  const uid = this.U[this.user].uid;
  if (uid === 0) return op === 'x' && n.t === 'f' ? (n.mode & 0o111) !== 0 : true;
  const sh = n.uid === uid ? 6 : (n.gid === this.curGid() || this.groupsOf(this.user).some(g => g.gid === n.gid)) ? 3 : 0;
  return ((n.mode >> sh) & ({ r: 4, w: 2, x: 1 })[op]) !== 0;
};
S.pathOf = function (d) {
  const parts = []; let cur = d; let guard = 0;
  while (cur !== this.fs.root && guard++ < 64) { const par = this.fs.ino[cur.parent]; let nm = '?'; par.ent.forEach((v, k) => { if (v === cur.n) nm = k; }); parts.unshift(nm); cur = par; }
  return '/' + parts.join('/');
};
S.resolve = function (path, follow, depth) {
  if (follow === undefined) follow = true; depth = depth || 0;
  const parts = path.split('/').filter(Boolean);
  let cur = this.fs.root, parent = cur, name = '/';
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i], last = i === parts.length - 1;
    if (cur.t !== 'd') return { err: 'ENOTDIR' };
    if (!this.can(cur, 'x')) return { err: 'EACCES' };
    if (p === '.') { name = '.'; continue; }
    if (p === '..') { parent = this.fs.ino[cur.parent]; cur = parent; name = '..'; continue; }
    const ino = cur.ent.get(p);
    if (ino == null) return { err: 'ENOENT', dir: last ? cur : null, name: p };
    let n = this.fs.ino[ino];
    if (n.t === 'l' && (follow || !last)) {
      if (depth > 8) return { err: 'ELOOP' };
      const base = this.pathOf(cur);
      const tgt = n.target.startsWith('/') ? n.target : (base === '/' ? '' : base) + '/' + n.target;
      const r = this.resolve(tgt, true, depth + 1); if (r.err) return { err: r.err, dangling: true };
      n = r.node;
    }
    parent = cur; name = p; cur = n;
  }
  if (/\/$/.test(path) && cur.t !== 'd' && parts.length) return { err: 'ENOTDIR' };
  return { node: cur, parent, name };
};
S.parentOf = function (path) {
  const clean = path.replace(/\/+$/, '') || '/';
  const i = clean.lastIndexOf('/'); const dname = clean.slice(0, i) || '/', bname = clean.slice(i + 1);
  const r = this.resolve(dname); if (r.err) return r; if (r.node.t !== 'd') return { err: 'ENOTDIR' };
  return { dir: r.node, name: bname };
};
const EMSG = { ENOENT: 'No existe el archivo o el directorio', ENOTDIR: 'No es un directorio', EACCES: 'Permiso denegado', EEXIST: 'El archivo ya existe', EISDIR: 'Es un directorio', ENOTEMPTY: 'El directorio no está vacío', EPERM: 'Operación no permitida', ELOOP: 'Demasiados niveles de enlaces simbólicos' };
function modeStr(n) {
  const t = n.t === 'f' ? '-' : n.t; const m = n.mode; const r = [];
  for (let i = 2; i >= 0; i--) { const b = (m >> (i * 3)) & 7; r.push(b & 4 ? 'r' : '-', b & 2 ? 'w' : '-', b & 1 ? 'x' : '-'); }
  if (m & 0o4000) r[2] = r[2] === 'x' ? 's' : 'S'; if (m & 0o2000) r[5] = r[5] === 'x' ? 's' : 'S'; if (m & 0o1000) r[8] = r[8] === 'x' ? 't' : 'T';
  return t + r.join('');
}
function bytes(s) { return new TextEncoder().encode(s).length; }
function fdate(d) { return MES[d.getMonth()] + ' ' + String(d.getDate()).padStart(2) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
S.size = function (n) { return n.t === 'd' ? 4096 : n.t === 'l' ? bytes(n.target) : n.t === 'f' ? bytes(n.data) : 0; };
S.nlink = function (n) { return n.t === 'd' ? 2 + [...n.ent.values()].filter(i => this.fs.ino[i] && this.fs.ino[i].t === 'd').length : n.t === 'f' ? n.links : 1; };
S._mkdir = function (dir, name, mode) { const n = this.fs.node('d', mode & 0o7777, this.U[this.user].uid, this.curGid()); this.fs.link(dir, name, n); return n; };
S._mkfile = function (dir, name, mode) { const n = this.fs.node('f', mode, this.U[this.user].uid, this.curGid()); this.fs.link(dir, name, n); return n; };

S.lex = function (line) {
  const toks = []; let w = null; let i = 0;
  const push = () => { if (w) { toks.push({ w }); w = null; } };
  const add = (c, q) => { if (!w) w = []; w.push({ c, q }); };
  while (i < line.length) {
    const c = line[i];
    if (c === "'") { const j = line.indexOf("'", i + 1); const s = j < 0 ? line.slice(i + 1) : line.slice(i + 1, j); if (!w) w = []; for (const ch of s) add(ch, true); if (!s.length) w.push({ c: '', q: true }); i = j < 0 ? line.length : j + 1; continue; }
    if (c === '"') { let j = i + 1; if (!w) w = []; let any = false;
      while (j < line.length && line[j] !== '"') { if (line[j] === '\\' && '"\\$'.includes(line[j + 1])) { add(line[j + 1], true); j += 2; any = true; continue; }
        if (line[j] === '$') { const m = /^\$(\w+|\{\w+\})/.exec(line.slice(j)); if (m) { for (const ch of this.var(m[1].replace(/[{}]/g, ''))) add(ch, true); j += m[0].length; any = true; continue; } }
        add(line[j], true); j++; any = true; }
      if (!any) w.push({ c: '', q: true }); i = j + 1; continue; }
    if (c === '\\') { if (i + 1 < line.length) add(line[i + 1], true); i += 2; continue; }
    if (c === ' ' || c === '\t') { push(); i++; continue; }
    if (c === '$') { const m = /^\$(\w+|\{\w+\})/.exec(line.slice(i)); if (m) { for (const ch of this.var(m[1].replace(/[{}]/g, ''))) add(ch, false); i += m[0].length; continue; } }
    if (c === '#' && !w) break;
    const rest = line.slice(i);
    if (w && w.length === 1 && w[0].c === '2' && !w[0].q && rest[0] === '>') { w = null; const m = /^>&1|^>>|^>/.exec(rest); toks.push({ op: '2' + m[0] }); i += m[0].length; continue; }
    let op = null;
    if (/^&>/.test(rest)) op = '&>'; else if (/^>&/.test(rest)) op = '>&'; else if (/^&&/.test(rest)) op = '&&'; else if (/^\|\|/.test(rest)) op = '||';
    else if (/^>>/.test(rest)) op = '>>'; else if (/^<</.test(rest)) op = '<<'; else if (/^<>/.test(rest)) op = '<>'; else if ('|;<>&'.includes(c)) op = c;
    if (op) { push(); toks.push({ op }); i += op.length; continue; }
    add(c, false); i++;
  }
  push(); return toks;
};
S.var = function (n) { return ({ HOME: this.home(), USER: this.user, PWD: this.cwd, PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/usr/games', SHELL: '/bin/bash', LOGNAME: this.user, HOSTNAME: this.host })[n] || ''; };
function braceExpand(s) {
  let depth = 0, start = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '{') { if (depth === 0) start = i; depth++; }
    else if (s[i] === '}' && depth > 0) { depth--; if (depth === 0) {
      const inner = s.slice(start + 1, i), pre = s.slice(0, start), post = s.slice(i + 1);
      const parts = []; let d = 0, last = 0;
      for (let j = 0; j < inner.length; j++) { if (inner[j] === '{') d++; else if (inner[j] === '}') d--; else if (inner[j] === ',' && d === 0) { parts.push(inner.slice(last, j)); last = j + 1; } }
      parts.push(inner.slice(last));
      let alts = null;
      if (parts.length > 1) alts = parts;
      else { const m = /^(-?\d+)\.\.(-?\d+)$/.exec(inner); if (m) { alts = []; const a = +m[1], b = +m[2], st = a <= b ? 1 : -1; for (let k = a; st > 0 ? k <= b : k >= b; k += st) alts.push(String(k)); } }
      if (!alts) continue;
      const out = []; alts.forEach(a => braceExpand(pre + a + post).forEach(x => out.push(x))); return out;
    } }
  }
  return [s];
}
function globRe(pat) {
  let r = '^';
  for (let i = 0; i < pat.length; i++) {
    const c = pat[i];
    if (c === '\\') { r += (pat[i + 1] || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); i++; }
    else if (c === '*') r += '[^/]*'; else if (c === '?') r += '[^/]';
    else if (c === '[') { const j = pat.indexOf(']', i + 2); if (j < 0) { r += '\\['; continue; } let b = pat.slice(i + 1, j); if (b[0] === '!' || b[0] === '^') b = '^' + b.slice(1); r += '[' + b.replace(/\\/g, '\\\\') + ']'; i = j; }
    else r += c.replace(/[.+^${}()|\\]/g, '\\$&');
  }
  return new RegExp(r + '$');
}
S.glob = function (pat) {
  const isAbs = pat.startsWith('/'); const comps = pat.split('/');
  let paths = [isAbs ? '/' : ''];
  for (let i = 0; i < comps.length; i++) {
    const c = comps[i]; if (c === '') continue; const next = [];
    const meta = /(^|[^\\])[*?[]/.test(c);
    paths.forEach(p => {
      const join = (nm) => p === '' ? nm : (p.endsWith('/') ? p + nm : p + '/' + nm);
      if (!meta) { next.push(join(c.replace(/\\(.)/g, '$1'))); return; }
      const dirPath = p === '' ? this.cwd : this.abs(p); const r = this.resolve(dirPath); if (r.err || r.node.t !== 'd' || !this.can(r.node, 'r')) return;
      const re = globRe(c); const hid = c[0] === '.' || c.startsWith('\\.');
      [...r.node.ent.keys()].sort((a, b) => a.localeCompare(b, 'es')).forEach(nm => { if (nm[0] === '.' && !hid) return; if (re.test(nm)) next.push(join(nm)); });
    });
    paths = next;
  }
  return paths.filter(p => p !== '' && !this.resolve(this.abs(p), false).err);
};
S.expandWord = function (w) {
  const anyQ = w.some(x => x.q);
  const pats = anyQ ? [w.map(x => x.q && '*?[\\'.includes(x.c) ? '\\' + x.c : x.c).join('')] : braceExpand(w.map(x => x.c).join(''));
  const out = [];
  pats.forEach(pt => {
    if (!w[0].q && (pt === '~' || pt.startsWith('~/'))) pt = this.home() + pt.slice(1);
    else if (!w[0].q) { const m = /^~([\w.-]+)(\/.*)?$/.exec(pt); if (m && this.U[m[1]]) pt = this.U[m[1]].home + (m[2] || ''); }
    if (/(^|[^\\])[*?[]/.test(pt)) { const g = this.glob(pt); if (g.length) { g.forEach(x => out.push(x)); return; } }
    out.push(pt.replace(/\\(.)/g, '$1'));
  });
  return out;
};

S.prompt = function () { const u = this.user; let p = this.cwd; const h = this.home(); if (p === h) p = '~'; else if (p.startsWith(h + '/')) p = '~' + p.slice(h.length); return { user: u, host: this.host, path: p, sym: u === 'root' ? '#' : '$' }; };
S.run = function (line) {
  line = line.replace(/\s+$/, '');
  if (!line.trim()) return '';
  this.hist.push(line); this.cmdLog.push(line); this.clearReq = false;
  let toks; try { toks = this.lex(line); } catch (e) { return 'bash: error de sintaxis'; }
  const groups = []; let cur = []; let conn = ';';
  toks.forEach(t => { if (t.op === ';' || t.op === '&&' || t.op === '||') { groups.push({ toks: cur, conn }); cur = []; conn = t.op; } else cur.push(t); });
  groups.push({ toks: cur, conn });
  let out = ''; let code = 0;
  for (const g of groups) {
    if (!g.toks.length) continue;
    if (g.conn === '&&' && code !== 0) continue; if (g.conn === '||' && code === 0) continue;
    const r = this.pipeline(g.toks); out += r.text; code = r.code;
  }
  this.lastOut = out; this.lastCode = code;
  return out.replace(/\n$/, '');
};
S.pipeline = function (toks) {
  const cmds = [[]]; toks.forEach(t => { if (t.op === '|') cmds.push([]); else cmds[cmds.length - 1].push(t); });
  let stdin = null, term = '', code = 0;
  for (let k = 0; k < cmds.length; k++) {
    const words = [], red = [];
    const ts = cmds[k];
    for (let i = 0; i < ts.length; i++) {
      const t = ts[i];
      if (t.op) { if (t.op === '2>&1') { red.push({ op: '2>&1' }); continue; } const nx = ts[i + 1]; if (!nx || nx.op) return { text: term + 'bash: error sintáctico cerca del elemento inesperado «newline»\n', code: 2 }; red.push({ op: t.op, file: this.expandWord(nx.w)[0] }); i++; continue; }
      this.expandWord(t.w).forEach(x => words.push(x));
    }
    let outF = null, errF = null, both = false, inData = stdin, errTo1 = false;
    for (const r of red) {
      if (r.op === '<' || r.op === '<>') { const f = this.resolve(this.abs(r.file)); if (f.err) { term += 'bash: ' + r.file + ': ' + EMSG[f.err] + '\n'; return { text: term, code: 1 }; } if (!this.can(f.node, 'r')) { term += 'bash: ' + r.file + ': Permiso denegado\n'; return { text: term, code: 1 }; } inData = f.node.data; continue; }
      if (r.op === '2>&1') { errTo1 = true; continue; }
      const app = r.op.endsWith('>>'); const isErr = r.op.startsWith('2'); const isBoth = r.op === '&>' || r.op === '>&';
      const fn = this.openW(r.file, app); if (fn.err) { term += 'bash: ' + r.file + ': ' + fn.err + '\n'; return { text: term, code: 1 }; }
      const tgt = { node: fn.node, app };
      if (isBoth) { outF = tgt; both = true; } else if (isErr) errF = tgt; else outF = tgt;
    }
    if (errTo1) both = true;
    const res = words.length ? this.exec(words, inData) : { o: '', e: '', c: 0 };
    if (res.clear) this.clearReq = true;
    code = res.c;
    let o = res.o || '', e = res.e || '';
    if (res.mix != null && !outF && !errF && !both && k === cmds.length - 1) { term += res.mix; continue; }
    if (both && !errF) { if (outF) { outF.node.data = (outF.app ? outF.node.data : '') + e + o; o = ''; e = ''; } else if (k < cmds.length - 1) { o = e + o; e = ''; } }
    if (errF && e) { errF.node.data += e; e = ''; }
    if (outF && o) { outF.node.data = (outF.app ? outF.node.data : '') + o; o = ''; }
    term += e;
    if (k < cmds.length - 1) stdin = o; else term += o;
  }
  return { text: term, code };
};
S.openW = function (file, app) {
  const p = this.abs(file); const r = this.resolve(p);
  if (!r.err) { if (r.node.t === 'd') return { err: 'Es un directorio' }; if (r.node.t === 'c') return { node: { data: '' } }; if (!this.can(r.node, 'w')) return { err: 'Permiso denegado' }; if (!app) r.node.data = ''; r.node.mtime = tick(); return { node: r.node }; }
  if (r.err !== 'ENOENT') return { err: EMSG[r.err] };
  const pr = this.parentOf(p); if (pr.err) return { err: EMSG[pr.err] };
  if (!this.can(pr.dir, 'w') || !this.can(pr.dir, 'x')) return { err: 'Permiso denegado' };
  return { node: this._mkfile(pr.dir, pr.name, 0o666 & ~this.umask) };
};
function flags(args) { const f = {}, rest = []; let end = false; args.forEach(a => { if (!end && a === '--') { end = true; return; } if (!end && /^--[\w=-]+/.test(a)) { f[a.slice(2)] = true; return; } if (!end && /^-[^-\d]/.test(a) && a.length > 1) { for (const c of a.slice(1)) f[c] = true; return; } rest.push(a); }); return { f, rest }; }
S.exec = function (words, stdin) {
  const cmd = words[0], args = words.slice(1);
  if (cmd === 'sudo') {
    let i = 0, asU = 'root', mode = null;
    while (i < args.length && /^-/.test(args[i])) { const a = args[i]; if (a === '-u') { asU = args[i + 1]; i += 2; continue; } if (a === '-i' || a === '--login') mode = 'i'; else if (a === '-s' || a === '--shell') mode = 's'; else if (a === '-l') mode = 'l'; else if (a === '-k') this.sudoAsked = false; i++; }
    const rest = args.slice(i);
    if (!rest.length && !mode) return { o: '', e: 'uso: sudo -h | -K | -k | -V\nuso: sudo [-u usuario] [-i | -s] [orden [arg ...]]\n', c: 1 };
    let pre = '';
    if (!this.isRoot()) { pre = this.sudoAsked ? '' : '[sudo] contraseña para ' + this.user + ': \n'; if (!this.groupsOf(this.user).some(g => g.name === 'sudo' || g.name === 'admin')) return { o: '', e: pre + this.user + ' no está en el archivo sudoers.\n', c: 1 }; this.sudoAsked = true; }
    if (mode === 'l') return ok(pre + 'Coincidiendo entradas por defecto para ' + this.user + ' en ' + this.host + ':\n    env_reset, mail_badpass, secure_path=/usr/local/sbin\\:/usr/local/bin\\:/usr/sbin\\:/usr/bin\\:/sbin\\:/bin\\:/snap/bin, use_pty\n\nEl usuario ' + this.user + ' puede ejecutar los siguientes comandos en ' + this.host + ':\n    (ALL : ALL) ALL\n');
    const tu = this.uget(asU); if (!tu) return { o: '', e: pre + 'sudo: usuario desconocido ' + asU + '\n', c: 1 };
    if (mode && !rest.length) { this.userStack.push({ user: this.user, cwd: this.cwd, egid: this.egid, login: mode === 'i' }); this.user = tu.name; this.egid = null; if (mode === 'i') this.cwd = tu.home; return ok(pre); }
    const r = this._as(tu.uid, () => this.exec(rest, stdin)); if (r.mix != null) r.mix = pre + r.mix; else r.e = pre + (r.e || ''); return r;
  }
  const C = this.cmds[cmd];
  if (C) { try { return C.call(this, args, stdin) || { o: '', e: '', c: 0 }; } catch (e) { return { o: '', e: cmd + ': error interno del simulador (' + e.message + ')\n', c: 1 }; } }
  const pk = Object.values(this.pkgs).find(p => p.cmds.includes(cmd));
  if (pk) { if (pk.st[1] === 'i') return this.pkgRun(pk, cmd, args); if (cmd === 'zsh' && this._ranZsh) return { o: '', e: 'bash: /usr/bin/zsh: No existe el archivo o el directorio\n', c: 127 };
    return { o: '', e: 'No se ha encontrado la orden «' + cmd + '», pero se puede instalar con:\nsudo apt install ' + pk.name + '\n', c: 127 }; }
  if (cmd.includes('/')) return this.runFile(cmd, args);
  return { o: '', e: cmd + ': orden no encontrada\n', c: 127 };
};
S.runFile = function (path, args) {
  const r = this.resolve(this.abs(path));
  if (r.err) return { o: '', e: 'bash: ' + path + ': ' + EMSG[r.err] + '\n', c: 127 };
  if (r.node.t === 'd') return { o: '', e: 'bash: ' + path + ': Es un directorio\n', c: 126 };
  if (!this.can(r.node, 'x')) return { o: '', e: 'bash: ' + path + ': Permiso denegado\n', c: 126 };
  const nm = path.split('/').pop();
  if (nm === 'cambia') return this.cmds.cambia.call(this, args);
  if (r.node.data === '\x7fGA') return this.gaRun(nm);
  return this.script(r.node.data);
};
S.script = function (data) {
  if (data.startsWith('\x7fELF')) return { o: '', e: '', c: 0 };
  let o = ''; data.split('\n').forEach(l => { if (l.trim() && !l.startsWith('#')) { const r = this.pipeline(this.lex(l)); o += r.text; } });
  return { o, e: '', c: 0 };
};

const C = {};
S.cmds = C;
const ok = (o) => ({ o: o || '', e: '', c: 0 });
const er = (e, o) => ({ o: o || '', e, c: 1 });
C.pwd = function () { return ok(this.cwd + '\n'); };
C.cd = function (a) {
  const t = a[0] == null ? this.home() : a[0] === '-' ? (this.oldcwd || this.cwd) : a[0];
  const p = this.abs(t); const r = this.resolve(p);
  if (r.err) return er('bash: cd: ' + a[0] + ': ' + EMSG[r.err] + '\n');
  if (r.node.t !== 'd') return er('bash: cd: ' + a[0] + ': No es un directorio\n');
  if (!this.can(r.node, 'x')) return er('bash: cd: ' + a[0] + ': Permiso denegado\n');
  this.oldcwd = this.cwd;
  const parts = []; p.split('/').forEach(x => { if (!x || x === '.') return; if (x === '..') parts.pop(); else parts.push(x); });
  this.cwd = '/' + parts.join('/'); return ok();
};
C.whoami = function () { return ok(this.user + '\n'); };
C.hostname = function () { return ok(this.host + '\n'); };
C.uname = function (a) { return ok(a.includes('-a') ? 'Linux ' + this.host + ' 6.8.0-45-generic #45-Ubuntu SMP x86_64 GNU/Linux\n' : 'Linux\n'); };
C.date = function () { return ok(new Date().toLocaleString('es-ES') + '\n'); };
C.clear = function () { return { o: '', e: '', c: 0, clear: true }; };
C.history = function () { return ok(this.hist.map((h, i) => String(i + 1).padStart(5) + '  ' + h).join('\n') + '\n'); };
C.echo = function (a) { let n = false, e = false; while (a[0] && /^-[ne]+$/.test(a[0])) { if (a[0].includes('n')) n = true; if (a[0].includes('e')) e = true; a = a.slice(1); } let s = a.join(' '); if (e) s = s.replace(/\\n/g, '\n').replace(/\\t/g, '\t'); return ok(s + (n ? '' : '\n')); };
C.printf = function (a) { if (!a.length) return er('printf: uso: printf formato [argumentos]\n'); let s = a[0].replace(/\\n/g, '\n').replace(/\\t/g, '\t'); let k = 1; s = s.replace(/%[sd]/g, () => a[k++] || ''); return ok(s); };
C.true = function () { return ok(); }; C.false = function () { return { o: '', e: '', c: 1 }; };
C.umask = function (a) { if (!a.length) return ok(this.umask.toString(8).padStart(4, '0') + '\n'); if (!/^[0-7]{1,4}$/.test(a[0])) return er('bash: umask: ' + a[0] + ': número octal fuera de rango\n'); this.umask = parseInt(a[0], 8) & 0o777; return ok(); };
C.help = function () { return ok('Órdenes del simulador:\n  pwd cd ls mkdir rmdir touch cat echo printf rm cp mv ln chmod umask stat\n  head tail wc grep sort find tree tar chown chgrp whoami id groups who su sudo exit\n  useradd adduser usermod userdel deluser passwd chage groupadd groupmod groupdel\n  gpasswd newgrp history clear type\n  apt apt-get dpkg apt-mark whereis whatis man systemctl\nAdmite comodines (* ? [..] {..}), ~, $HOME, redirecciones (> >> 2> &> < 2>&1),\ntuberías (|), ; y &&. Ejecuta programas con ./nombre. Usuarios: alumno (grupo sudo), alumno2 y root (bloqueado: usa sudo).\n'); };
C.whatis = function (a) { const D = { ls: 'ls (1)               - list directory contents', cd: 'cd: nada apropiado.', cat: 'cat (1)              - concatenate files and print on the standard output', cp: 'cp (1)               - copy files and directories', mv: 'mv (1)               - move (rename) files', rm: 'rm (1)               - remove files or directories', fork: 'fork (2)             - create a child process', chmod: 'chmod (1)            - change file mode bits', umask: 'umask (2)            - set file mode creation mask', ln: 'ln (1)               - make links between files', apt: 'apt (8)              - command-line interface', dpkg: 'dpkg (1)             - package manager for Debian', find: 'find (1)             - search for files in a directory hierarchy', grep: 'grep (1)             - print lines that match patterns', wc: 'wc (1)               - print newline, word, and byte counts for each file', mkdir: 'mkdir (1)            - make directories' }; return ok(a.map(x => D[x] || x + ': nada apropiado.').join('\n') + '\n'); };
C.man = function (a) { if (!a.length) return er('¿Qué página de manual desea?\n'); const n = a[a.length - 1]; return ok('[Manual de ' + n + ': el simulador solo muestra la descripción]\n' + C.whatis.call(this, [n]).o); };
C.whereis = function (a) { return ok(a.map(n => { const pk = Object.values(this.pkgs).find(p => p.cmds.includes(n) || p.name === n);
  if (n === 'zsh') return this.pkgs.zsh.st[1] === 'i' ? 'zsh: /usr/bin/zsh /etc/zsh /usr/share/zsh /usr/share/man/man1/zsh.1.gz' : (this.pkgs['zsh-common'].st !== 'un' ? 'zsh: /etc/zsh /usr/share/zsh /usr/share/man/man1/zsh.1.gz' : 'zsh:');
  if (pk) return pk.st[1] === 'i' ? n + ': ' + (pk.files.find(f => /bin\//.test(f)) || '') + ' /usr/share/man/man1/' + n + '.1.gz' : n + ':';
  if (['ls', 'cat', 'cp', 'mv', 'rm', 'passwd', 'grep'].includes(n)) return n + ': /usr/bin/' + n + ' /usr/share/man/man1/' + n + '.1.gz';
  return n + ':'; }).join('\n') + '\n'); };
C.type = function (a) { return ok(a.map(n => ['cd', 'echo', 'pwd', 'umask', 'exit', 'type', 'history'].includes(n) ? n + ' es una orden interna del shell' : C[n] ? n + ' es /usr/bin/' + n : 'bash: type: ' + n + ': no se encontró').join('\n') + '\n'); };
C.which = function (a) { return ok(a.filter(n => C[n] && !['cd', 'umask', 'exit'].includes(n)).map(n => '/usr/bin/' + n).join('\n') + '\n'); };

C.ls = function (args) {
  const { f, rest } = flags(args);
  const FT = f['full-time'], L = f.l || FT, A = f.a, D = f.d, I = f.i, F = f.F, R = f.R, T = f.t || f['sort=time'];
  // como el ls real: un nombre por línea si la salida no es la terminal (tubería, $( ), > fichero) o con -1
  const ONE = f['1'] || this._notty > 0;
  const pad2 = x => String(x).padStart(2, '0');
  const ftime = d => { const z = -d.getTimezoneOffset(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()) + '.' + String(d.getMilliseconds()).padStart(3, '0') + '000000 ' + (z < 0 ? '-' : '+') + pad2(Math.floor(Math.abs(z) / 60)) + pad2(Math.abs(z) % 60); };
  let o = '', e = '';
  const targets = rest.length ? rest : ['.'];
  const fmt = (nn, name) => {
    let s = '';
    if (I) s += nn.n + ' ';
    if (L) s += modeStr(nn) + ' ' + this.nlink(nn) + ' ' + (this.UN[nn.uid] || nn.uid) + ' ' + (this.GN[nn.gid] || nn.gid) + ' ' + (FT ? this.size(nn) + ' ' + ftime(nn.mtime) : String(this.size(nn)).padStart(5) + ' ' + fdate(nn.mtime)) + ' ';
    s += name;
    if (F) s += nn.t === 'd' ? '/' : nn.t === 'l' ? '@' : nn.t === 'p' ? '|' : (nn.t === 'f' && (nn.mode & 0o111)) ? '*' : '';
    if (L && nn.t === 'l') s += ' -> ' + nn.target;
    return s;
  };
  const files = [], dirs = [];
  targets.forEach(t => {
    const p = this.abs(t); const lr = this.resolve(p, false);
    if (lr.err) { e += "ls: no se puede acceder a '" + t + "': " + EMSG[lr.err] + '\n'; return; }
    let node = lr.node;
    if (node.t === 'l' && (!L || /\/$/.test(t))) { const r = this.resolve(p); if (!r.err) node = r.node; }
    if (node.t === 'd' && !D) dirs.push({ t, node }); else files.push(fmt(node, t));
  });
  if (files.length) o += (L || I || ONE ? files.join('\n') : files.join('  ')) + '\n';
  const multi = dirs.length + files.length > 1;
  const listDir = (t, node, header) => {
    if (header) o += (o ? '\n' : '') + t + ':\n';
    if (!this.can(node, 'r')) { e += "ls: no se puede abrir el directorio '" + t + "': Permiso denegado\n"; return; }
    const names = [...node.ent.keys()].filter(n => A || n[0] !== '.').sort((a, b) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, ''), 'es'));
    if (T) names.sort((a, b) => this.fs.ino[node.ent.get(b)].mtime - this.fs.ino[node.ent.get(a)].mtime);
    const canX = this.can(node, 'x');
    const out = [];
    if (A && canX) { out.push(fmt(node, '.')); out.push(fmt(this.fs.ino[node.parent], '..')); }
    let total = 0;
    names.forEach(nm => { const n = this.fs.ino[node.ent.get(nm)];
      if (!canX) { e += "ls: no se puede acceder a '" + (t === '.' ? '' : t.replace(/\/$/, '') + '/') + nm + "': Permiso denegado\n"; out.push((L ? '?????????? ? ?      ?        ?            ? ' : '') + nm); return; }
      total += n.t === 'd' ? 4 : Math.ceil(this.size(n) / 4096) * 4; out.push(fmt(n, nm)); });
    if (L && canX) o += 'total ' + (total + (A ? 8 : 0)) + '\n';
    if (out.length) o += (L || I || ONE ? out.join('\n') : out.join('  ')) + '\n';
    if (R) names.forEach(nm => { const n = this.fs.ino[node.ent.get(nm)]; if (n && n.t === 'd') listDir((t === '.' ? '.' : t.replace(/\/$/, '')) + '/' + nm, n, true); });
  };
  dirs.forEach(d => listDir(d.t, d.node, multi || R));
  return { o, e, c: e ? 2 : 0 };
};
C.mkdir = function (args) {
  const a = []; let mode = null, P = false, v = false;
  for (let i = 0; i < args.length; i++) { const x = args[i];
    if (x === '-m' || x === '--mode') { mode = args[++i]; continue; } if (/^-m\d+$/.test(x)) { mode = x.slice(2); continue; } if (/^--mode=/.test(x)) { mode = x.slice(7); continue; }
    if (/^-[pmv]+$/.test(x)) { if (x.includes('p')) P = true; if (x.includes('v')) v = true; if (x.includes('m')) mode = args[++i]; continue; } if (x === '--parents') { P = true; continue; } a.push(x); }
  if (!a.length) return er('mkdir: falta un operando\n');
  let e = '', o = '';
  let m = 0o777 & ~this.umask;
  if (mode != null) { if (!/^[0-7]{1,4}$/.test(mode)) return er("mkdir: modo no válido «" + mode + "»\n"); m = parseInt(mode, 8); }
  a.forEach(d => {
    const p = this.abs(d);
    if (P) {
      const parts = p.split('/').filter(Boolean); let cur = this.fs.root;
      for (let i = 0; i < parts.length; i++) { const nm = parts[i];
        if (nm === '..') { cur = this.fs.ino[cur.parent]; continue; } if (nm === '.') continue;
        if (!this.can(cur, 'x')) { e += "mkdir: no se puede crear el directorio «" + d + "»: Permiso denegado\n"; return; }
        const ex = cur.ent.get(nm);
        if (ex != null) { let n = this.fs.ino[ex]; if (n.t === 'l') { const r = this.resolve(this.pathOf(cur) + '/' + nm); n = r.node; } if (!n || n.t !== 'd') { e += "mkdir: no se puede crear el directorio «" + d + "»: El archivo ya existe\n"; return; } cur = n; continue; }
        if (!this.can(cur, 'w')) { e += "mkdir: no se puede crear el directorio «" + d + "»: Permiso denegado\n"; return; }
        cur = this._mkdir(cur, nm, i === parts.length - 1 ? m : (0o777 & ~this.umask) | 0o300); if (v) o += "mkdir: se ha creado el directorio '" + d + "'\n";
      }
      return;
    }
    const r = this.parentOf(p);
    if (r.err) { e += "mkdir: no se puede crear el directorio «" + d + "»: " + EMSG[r.err] + '\n'; return; }
    if (r.dir.ent.has(r.name)) { e += "mkdir: no se puede crear el directorio «" + d + "»: El archivo ya existe\n"; return; }
    if (!this.can(r.dir, 'w')) { e += "mkdir: no se puede crear el directorio «" + d + "»: Permiso denegado\n"; return; }
    this._mkdir(r.dir, r.name, m); if (v) o += "mkdir: se ha creado el directorio '" + d + "'\n";
  });
  return { o, e, c: e ? 1 : 0 };
};
C.touch = function (args) {
  let e = '', when = null; args = args.slice(); const di = args.findIndex(a => a === '-d' || a === '--date');
  if (di >= 0) { const d = new Date(String(args[di + 1] || '').trim().replace(' ', 'T')); if (isNaN(d)) return er("touch: fecha no válida '" + (args[di + 1] || '') + "'\n"); when = d; args.splice(di, 2); }
  flags(args).rest.forEach(t => { const p = this.abs(t); const r = this.resolve(p);
    if (!r.err) { if (!this.can(r.node, 'w') && this.U[this.user].uid !== r.node.uid) e += "touch: no se puede efectuar 'touch' sobre '" + t + "': Permiso denegado\n"; else r.node.mtime = when || tick(); return; }
    const pr = this.parentOf(p); if (pr.err) { e += "touch: no se puede efectuar 'touch' sobre '" + t + "': " + EMSG[pr.err] + '\n'; return; }
    if (!this.can(pr.dir, 'w')) { e += "touch: no se puede efectuar 'touch' sobre '" + t + "': Permiso denegado\n"; return; }
    const nf = this._mkfile(pr.dir, pr.name, 0o666 & ~this.umask); if (when && nf) nf.mtime = when; });
  return { o: '', e, c: e ? 1 : 0 };
};
// -n numera las líneas, -E (o -e) marca el final con $, -T (o -t) escribe los tabuladores como ^I, -A = -ET
function catTx(f, s) {
  if (!(f.n || f.E || f.e || f.T || f.t || f.A)) return s;
  const parts = s.split('\n'), end = parts[parts.length - 1] === ''; if (end) parts.pop();
  return parts.map((l, i) => (f.n ? String(i + 1).padStart(6) + '\t' : '') + (f.T || f.t || f.A ? l.replace(/\t/g, '^I') : l) + ((f.E || f.e || f.A) && (end || i < parts.length - 1) ? '$' : '')).join('\n') + (end ? '\n' : '');
}
C.cat = function (args, stdin) {
  const { f, rest } = flags(args); if (!rest.length) return ok(stdin == null ? '' : catTx(f, stdin));
  let o = '', e = '', mix = '';
  rest.forEach(t => { const r = this.resolve(this.abs(t)); let m = '';
    if (r.err) m = 'cat: ' + t + ': ' + EMSG[r.err] + '\n'; else if (r.node.t === 'd') m = 'cat: ' + t + ': Es un directorio\n';
    else if (!this.can(r.node, 'r')) m = 'cat: ' + t + ': Permiso denegado\n';
    if (m) { e += m; mix += m; } else { const d = catTx(f, r.node.data || ''); o += d; mix += d; } });
  return { o, e, mix, c: e ? 1 : 0 };
};
C.more = C.cat; C.less = C.cat;
S.readIn = function (rest, stdin, name) { if (!rest.length) return { data: stdin || '' }; const r = this.resolve(this.abs(rest[0])); if (r.err) return { err: name + ': ' + rest[0] + ': ' + EMSG[r.err] + '\n' }; if (r.node.t === 'd') return { err: name + ': ' + rest[0] + ': Es un directorio\n' }; if (!this.can(r.node, 'r')) return { err: name + ': ' + rest[0] + ': Permiso denegado\n' }; return { data: r.node.data }; };
function nArg(args, def) { let n = def; const rest = []; for (let i = 0; i < args.length; i++) { const a = args[i]; if (a === '-n') { n = parseInt(args[++i], 10); continue; } if (/^-n\d+$/.test(a)) { n = parseInt(a.slice(2), 10); continue; } if (/^-\d+$/.test(a)) { n = parseInt(a.slice(1), 10); continue; } rest.push(a); } return { n, rest }; }
function lines(d) { const l = d.split('\n'); if (l[l.length - 1] === '') l.pop(); return l; }
C.head = function (args, stdin) { const { n, rest } = nArg(args, 10); const r = this.readIn(rest, stdin, 'head'); if (r.err) return er(r.err); const l = lines(r.data).slice(0, n); return ok(l.length ? l.join('\n') + '\n' : ''); };
C.tail = function (args, stdin) { const { n, rest } = nArg(args, 10); const r = this.readIn(rest, stdin, 'tail'); if (r.err) return er(r.err); const l = lines(r.data).slice(-n); return ok(l.length ? l.join('\n') + '\n' : ''); };
C.wc = function (args, stdin) {
  const { f, rest } = flags(args); const r = this.readIn(rest, stdin, 'wc'); if (r.err) return er(r.err);
  const d = r.data; const L = (d.match(/\n/g) || []).length, W = (d.match(/\S+/g) || []).length, B = bytes(d), M = [...d].length;
  const parts = []; const any = f.l || f.w || f.c || f.m;
  if (f.l || !any) parts.push(L); if (f.w || !any) parts.push(W); if (f.m) parts.push(M); if (f.c || !any) parts.push(B);
  return ok(parts.join(' ') + (rest[0] ? ' ' + rest[0] : '') + '\n');
};
C.grep = function (args, stdin) {
  const { f, rest } = flags(args); if (!rest.length) return er('Modo de empleo: grep [OPCIÓN]... PATRONES [FICHERO]...\n');
  const pat = rest[0]; const r = this.readIn(rest.slice(1), stdin, 'grep'); if (r.err) return er(r.err);
  let re; try { re = new RegExp(pat, f.i ? 'i' : ''); } catch (x) { re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); }
  const m = lines(r.data).filter(l => f.v ? !re.test(l) : re.test(l));
  if (f.c) return ok(m.length + '\n'); return { o: m.length ? m.join('\n') + '\n' : '', e: '', c: m.length ? 0 : 1 };
};
C.sort = function (args, stdin) { const { f, rest } = flags(args); const r = this.readIn(rest, stdin, 'sort'); if (r.err) return er(r.err); const l = lines(r.data); l.sort(f.n ? (a, b) => parseFloat(a) - parseFloat(b) : (a, b) => a.localeCompare(b, 'es')); if (f.r) l.reverse(); return ok(l.length ? l.join('\n') + '\n' : ''); };
C.rm = function (args) {
  const { f, rest } = flags(args); const rec = f.r || f.R || f.recursive; let e = '', o = '';
  if (!rest.length) return er('rm: falta un operando\n');
  rest.forEach(t => {
    const p = this.abs(t); const pr = this.parentOf(p);
    if (pr.err) { if (!f.f) e += "rm: no se puede borrar '" + t + "': " + EMSG[pr.err] + '\n'; return; }
    const ino = pr.dir.ent.get(pr.name);
    if (ino == null) { if (!f.f) e += "rm: no se puede borrar '" + t + "': No existe el archivo o el directorio\n"; return; }
    const n = this.fs.ino[ino];
    if (n.t === 'd' && !rec) { e += "rm: no se puede borrar '" + t + "': Es un directorio\n"; return; }
    const del = (dir, name, node, label) => {
      if (node.t === 'd') {
        if (!this.can(node, 'r') || !this.can(node, 'x')) { e += "rm: no se puede borrar '" + label + "': Permiso denegado\n"; return false; }
        let okAll = true; [...node.ent.keys()].forEach(k => { if (!del(node, k, this.fs.ino[node.ent.get(k)], label + '/' + k)) okAll = false; });
        if (!okAll) return false;
      }
      if (!this.can(dir, 'w') || !this.can(dir, 'x')) { e += "rm: no se puede borrar '" + label + "': Permiso denegado\n"; return false; }
      const uid = this.U[this.user].uid;
      if ((dir.mode & 0o1000) && uid !== 0 && node.uid !== uid && dir.uid !== uid) { e += "rm: no se puede borrar '" + label + "': Operación no permitida\n"; return false; }
      if (node.t === 'f' && !f.f && !this.can(node, 'w') && uid !== 0) o += "rm: ¿borrar el fichero regular '" + label + "' protegido contra escritura? (s/n) s\n";
      this.fs.unlink(dir, name); return true;
    };
    del(pr.dir, pr.name, n, t);
  });
  return { o, e, c: e ? 1 : 0 };
};
C.rmdir = function (args) {
  const { f, rest } = flags(args); let e = '', o = '';
  if (!rest.length) return er('rmdir: falta un operando\n');
  rest.forEach(t => {
    const go = (path) => { const pr = this.parentOf(this.abs(path)); if (pr.err) { e += "rmdir: fallo al borrar '" + path + "': " + EMSG[pr.err] + '\n'; return false; }
      const ino = pr.dir.ent.get(pr.name); if (ino == null) { e += "rmdir: fallo al borrar '" + path + "': No existe el archivo o el directorio\n"; return false; }
      const n = this.fs.ino[ino]; if (n.t !== 'd') { e += "rmdir: fallo al borrar '" + path + "': No es un directorio\n"; return false; }
      if (n.ent.size) { if (!f['ignore-fail-on-non-empty']) e += "rmdir: fallo al borrar '" + path + "': El directorio no está vacío\n"; return false; }
      if (!this.can(pr.dir, 'w')) { e += "rmdir: fallo al borrar '" + path + "': Permiso denegado\n"; return false; }
      this.fs.unlink(pr.dir, pr.name); if (f.v) o += "rmdir: borrando el directorio, '" + path + "'\n"; return true; };
    if (!go(t)) return;
    if (f.p) { let p = t.replace(/\/+$/, ''); while (p.includes('/')) { p = p.slice(0, p.lastIndexOf('/')); if (!p || !go(p)) break; } }
  });
  return { o, e, c: e ? 1 : 0 };
};
S.copyNode = function (src, dstDir, name, keep) {
  const uid = this.U[this.user].uid;
  if (src.t === 'd') {
    const n = this._mkdir(dstDir, name, keep ? src.mode : (src.mode & ~this.umask));
    if (keep) { n.mtime = src.mtime; if (uid === 0) { n.uid = src.uid; n.gid = src.gid; } }
    [...src.ent.keys()].forEach(k => this.copyNode(this.fs.ino[src.ent.get(k)], n, k, keep)); return n;
  }
  if (src.t === 'l') { const n = this.fs.node('l', 0o777, uid, this.curGid()); n.target = src.target; this.fs.link(dstDir, name, n); return n; }
  const n = this._mkfile(dstDir, name, keep ? src.mode : (src.mode & 0o777 & ~this.umask)); n.data = src.data;
  if (keep) { n.mtime = src.mtime; if (uid === 0) { n.uid = src.uid; n.gid = src.gid; } }
  return n;
};
C.cp = function (args) {
  const { f, rest } = flags(args); const rec = f.r || f.R || f.recursive || f.a, keep = f.p || f.a || f.preserve; let e = '';
  if (rest.length < 2) return er("cp: falta el fichero de destino después de '" + (rest[0] || '') + "'\n");
  const dst = rest[rest.length - 1], srcs = rest.slice(0, -1);
  const dp = this.abs(dst); const dr = this.resolve(dp); const dstIsDir = !dr.err && dr.node.t === 'd';
  if (srcs.length > 1 && !dstIsDir) return er("cp: el destino '" + dst + "' no es un directorio\n");
  srcs.forEach(s => {
    const sp = this.abs(s); const sr = this.resolve(sp); const contents = /\/\.$/.test(s);
    if (sr.err) { e += "cp: no se puede efectuar `stat' sobre '" + s + "': " + EMSG[sr.err] + '\n'; return; }
    if (sr.node.t === 'd' && !rec) { e += "cp: -r no especificado; se omite el directorio '" + s + "'\n"; return; }
    if (sr.node.t !== 'd' && !this.can(sr.node, 'r')) { e += "cp: no se puede abrir '" + s + "' para lectura: Permiso denegado\n"; return; }
    let dir, name;
    if (dstIsDir) { dir = dr.node; name = sp.replace(/\/+\.?$/, '').split('/').pop(); }
    else { const pr = this.parentOf(dp); if (pr.err) { e += "cp: no se puede crear el fichero regular '" + dst + "': " + EMSG[pr.err] + '\n'; return; } dir = pr.dir; name = pr.name; }
    if (sr.node.t === 'd' && contents && dstIsDir) { [...sr.node.ent.keys()].forEach(k => { if (!dr.node.ent.has(k)) this.copyNode(this.fs.ino[sr.node.ent.get(k)], dr.node, k, keep); }); return; }
    if (sr.node.t === 'd') { let c = dir; while (true) { if (c === sr.node) { e += "cp: no se puede copiar un directorio, '" + s + "', en sí mismo\n"; return; } if (c === this.fs.root) break; c = this.fs.ino[c.parent]; } }
    const ex = dir.ent.get(name);
    if (ex != null) { const en = this.fs.ino[ex];
      if (f.n || f['update=none']) return;
      if (en.t === 'f' && sr.node.t === 'f') { if (en === sr.node) { e += "cp: '" + s + "' y '" + dst + "' son el mismo fichero\n"; return; }
        if (f.u && en.mtime >= sr.node.mtime) return;
        if (f.b) { this.copyNode(en, dir, name + '~', true); }
        if (!this.can(en, 'w')) { if (f.f) { this.fs.unlink(dir, name); this.copyNode(sr.node, dir, name, keep); return; } e += "cp: no se puede crear el fichero regular '" + dst + "': Permiso denegado\n"; return; }
        en.data = sr.node.data; en.mtime = keep ? sr.node.mtime : tick(); return; }
      if (en.t === 'd' && sr.node.t === 'd') { [...sr.node.ent.keys()].forEach(k => { if (!en.ent.has(k)) this.copyNode(this.fs.ino[sr.node.ent.get(k)], en, k, keep); }); return; }
    }
    if (!this.can(dir, 'w')) { e += "cp: no se puede crear el fichero regular '" + dst + "': Permiso denegado\n"; return; }
    this.copyNode(sr.node, dir, name, keep);
  });
  return { o: '', e, c: e ? 1 : 0 };
};
C.mv = function (args) {
  const { f, rest } = flags(args); let e = '';
  if (rest.length < 2) return er("mv: falta el fichero de destino después de '" + (rest[0] || '') + "'\n");
  const dst = rest[rest.length - 1], srcs = rest.slice(0, -1);
  const dp = this.abs(dst); const dr = this.resolve(dp); const dstIsDir = !dr.err && dr.node.t === 'd';
  if (srcs.length > 1 && !dstIsDir) return er("mv: el destino '" + dst + "' no es un directorio\n");
  srcs.forEach(s => {
    const pr = this.parentOf(this.abs(s)); if (pr.err || !pr.dir.ent.has(pr.name)) { e += "mv: no se puede efectuar `stat' sobre '" + s + "': No existe el archivo o el directorio\n"; return; }
    const node = this.fs.ino[pr.dir.ent.get(pr.name)];
    let dir, name; if (dstIsDir) { dir = dr.node; name = pr.name; } else { const q = this.parentOf(dp); if (q.err) { e += "mv: no se puede mover '" + s + "' a '" + dst + "': " + EMSG[q.err] + '\n'; return; } dir = q.dir; name = q.name; }
    if (!this.can(pr.dir, 'w') || !this.can(dir, 'w')) { e += "mv: no se puede mover '" + s + "' a '" + dst + "': Permiso denegado\n"; return; }
    if (node.t === 'd') { let c = dir; while (true) { if (c === node) { e += "mv: no se puede mover '" + s + "' a un subdirectorio de sí mismo\n"; return; } if (c === this.fs.root) break; c = this.fs.ino[c.parent]; } }
    if (dir.ent.has(name)) { if (f.n) return; const old = this.fs.ino[dir.ent.get(name)]; if (old === node) return; if (old.t === 'd' && old.ent.size) { e += "mv: no se puede mover '" + s + "' a '" + dst + "': El directorio no está vacío\n"; return; } this.fs.unlink(dir, name); }
    pr.dir.ent.delete(pr.name); if (node.t !== 'd') node.links--;
    this.fs.link(dir, name, node);
  });
  return { o: '', e, c: e ? 1 : 0 };
};
C.ln = function (args) {
  const { f, rest } = flags(args); let e = '';
  if (!rest.length) return er('ln: falta un operando\n');
  const one = rest.length === 1; const dst = one ? '.' : rest[rest.length - 1]; const srcs = one ? rest : rest.slice(0, -1);
  const dp = this.abs(dst); const dr = this.resolve(dp); const dstIsDir = !dr.err && dr.node.t === 'd';
  srcs.forEach(s => {
    let dir, name;
    if (dstIsDir) { dir = dr.node; name = s.replace(/\/+$/, '').split('/').pop(); }
    else { const q = this.parentOf(dp); if (q.err) { e += "ln: fallo al crear el enlace '" + dst + "': " + EMSG[q.err] + '\n'; return; } dir = q.dir; name = q.name; }
    const label = dstIsDir ? (dst === '.' ? name : dst.replace(/\/$/, '') + '/' + name) : dst;
    if (dir.ent.has(name)) { if (f.f) this.fs.unlink(dir, name); else { e += "ln: fallo al crear el enlace " + (f.s ? 'simbólico' : 'duro') + " '" + label + "': El archivo ya existe\n"; return; } }
    if (!this.can(dir, 'w')) { e += "ln: fallo al crear el enlace '" + label + "': Permiso denegado\n"; return; }
    if (f.s) { const n = this.fs.node('l', 0o777, this.U[this.user].uid, this.curGid()); n.target = s; this.fs.link(dir, name, n); return; }
    const sr = this.resolve(this.abs(s));
    if (sr.err) { e += "ln: fallo al acceder a '" + s + "': " + EMSG[sr.err] + '\n'; return; }
    if (sr.node.t === 'd') { e += "ln: '" + s + "': no se permiten enlaces duros para directorios\n"; return; }
    this.fs.link(dir, name, sr.node);
  });
  return { o: '', e, c: e ? 1 : 0 };
};
S.symChmod = function (spec, mode, isDir) {
  const um = this.umask;
  for (const part of spec.split(',')) {
    const m = /^([ugoa]*)([+\-=])([rwxXst]*)$/.exec(part); if (!m) return null;
    const who = m[1] || ''; const op = m[2]; const perms = m[3];
    const W = who === '' ? 'ugo' : who.replace('a', 'ugo');
    let bits = 0;
    for (const p of perms) {
      if (p === 'r' || p === 'w' || p === 'x' || (p === 'X' && (isDir || (mode & 0o111)))) { const v = p === 'r' ? 4 : p === 'w' ? 2 : 1; if (W.includes('u')) bits |= v << 6; if (W.includes('g')) bits |= v << 3; if (W.includes('o')) bits |= v; }
      if (p === 's') { if (W.includes('u')) bits |= 0o4000; if (W.includes('g')) bits |= 0o2000; }
      if (p === 't') bits |= 0o1000;
    }
    if (who === '' && op !== '=') bits &= (~um & 0o777) | 0o7000;
    if (op === '+') mode |= bits; else if (op === '-') mode &= ~bits;
    else { let clear = 0; if (W.includes('u')) clear |= 0o4700; if (W.includes('g')) clear |= 0o2070; if (W.includes('o')) clear |= 0o1007; mode = (mode & ~clear) | bits; }
  }
  return mode;
};
C.chmod = function (args) {
  let R = false; const rest = []; args.forEach(a => { if (a === '-R' || a === '--recursive') R = true; else if (a === '-v') { /* nada */ } else rest.push(a); });
  if (rest.length < 2) return er("chmod: falta un operando después de '" + (rest[0] || '') + "'\n");
  const spec = rest[0]; let e = '';
  const apply = (n, label) => {
    const uid = this.U[this.user].uid;
    if (uid !== 0 && n.uid !== uid) { e += "chmod: cambiando los permisos de '" + label + "': Operación no permitida\n"; return; }
    if (/^[0-7]{1,4}$/.test(spec)) n.mode = parseInt(spec, 8);
    else { const m = this.symChmod(spec, n.mode, n.t === 'd'); if (m == null) { e += "chmod: modo no válido: «" + spec + "»\n"; return; } n.mode = m; }
    if (R && n.t === 'd') [...n.ent.keys()].forEach(k => { const c = this.fs.ino[n.ent.get(k)]; if (c.t !== 'l') apply(c, label + '/' + k); });
  };
  rest.slice(1).forEach(t => { const r = this.resolve(this.abs(t)); if (r.err) { e += "chmod: no se puede acceder a '" + t + "': " + EMSG[r.err] + '\n'; return; } apply(r.node, t); });
  return { o: '', e, c: e ? 1 : 0 };
};
C.stat = function (args) {
  let o = '', e = '';
  flags(args).rest.forEach(t => { const r = this.resolve(this.abs(t), false); if (r.err) { e += "stat: no se puede efectuar `stat' sobre '" + t + "': " + EMSG[r.err] + '\n'; return; } const n = r.node;
    o += '  Fichero: ' + t + (n.t === 'l' ? ' -> ' + n.target : '') + '\n  Tamaño: ' + this.size(n) + '\tTipo: ' + ({ f: 'fichero regular', d: 'directorio', l: 'enlace simbólico', c: 'fichero especial de caracteres', b: 'fichero especial de bloques', p: 'tubería' })[n.t] + '\nNodo-i: ' + n.n + '  Enlaces: ' + this.nlink(n) + '\nAcceso: (' + (n.mode & 0o7777).toString(8).padStart(4, '0') + '/' + modeStr(n) + ')  Uid: (' + n.uid + '/' + this.UN[n.uid] + ')  Gid: (' + n.gid + '/' + this.GN[n.gid] + ')\n'; });
  return { o, e, c: e ? 1 : 0 };
};
C.tree = function (args) {
  if (this.pkgs.tree.st[1] !== 'i') return { o: '', e: 'No se ha encontrado la orden «tree», pero se puede instalar con:\nsudo apt install tree\n', c: 127 };
  const { f, rest } = flags(args); const t = rest[0] || '.'; const r = this.resolve(this.abs(t)); if (r.err) return er(t + ' [error opening dir]\n');
  let o = t + '\n', nd = 0, nf = 0;
  const walk = (n, pre) => { const names = [...n.ent.keys()].filter(k => k[0] !== '.' && (!f.d || this.fs.ino[n.ent.get(k)].t === 'd')).sort((a, b) => a.localeCompare(b, 'es'));
    names.forEach((k, i) => { const c = this.fs.ino[n.ent.get(k)]; const last = i === names.length - 1; o += pre + (last ? '└── ' : '├── ') + k + '\n'; if (c.t === 'd') { nd++; walk(c, pre + (last ? '    ' : '│   ')); } else nf++; }); };
  walk(r.node, ''); o += '\n' + nd + ' directories' + (f.d ? '' : ', ' + nf + ' files') + '\n'; return ok(o);
};
C.find = function (args) {
  const paths = []; let i = 0; while (i < args.length && !args[i].startsWith('-')) paths.push(args[i++]);
  if (!paths.length) paths.push('.');
  const tests = []; let or = false, p0 = false, execCmd = null; const hits = [];
  for (; i < args.length; i++) { const a = args[i];
    if (a === '-name' || a === '-iname') { const re = globRe(args[++i] || ''); const ci = a === '-iname'; tests.push(n => (ci ? new RegExp(re.source, 'i') : re).test(n.name)); }
    else if (a === '-type') { const t = args[++i]; tests.push(n => n.node.t === t); }
    else if (a === '-user') { const u = args[++i]; tests.push(n => this.UN[n.node.uid] === u); }
    else if (a === '-perm') { const p = args[++i]; const v = parseInt(p.replace(/^[-/]/, ''), 8); tests.push(n => p[0] === '-' ? (n.node.mode & v) === v : (n.node.mode & 0o7777) === v); }
    else if (a === '-o') or = true;
    else if (a === '-uid') { const v = +args[++i]; tests.push(n => n.node.uid === v); }
    else if (a === '-gid') { const v = +args[++i]; tests.push(n => n.node.gid === v); }
    else if (a === '-group') { const g = args[++i]; tests.push(n => this.GN[n.node.gid] === g); }
    else if (a === '-nouser') tests.push(n => this.UN[n.node.uid] == null);
    else if (a === '-nogroup') tests.push(n => this.GN[n.node.gid] == null);
    else if (a === '-print0') p0 = true;
    else if (a === '-exec') { const ex = []; i++; while (i < args.length && args[i] !== ';' && args[i] !== '+') ex.push(args[i++]); if (i >= args.length) return er("find: falta un argumento para '-exec'\n"); execCmd = { w: ex, plus: args[i] === '+' }; }
  }
  let o = '', e = '';
  const walk = (node, path, name) => {
    const item = { node, name };
    const res = tests.length ? (or ? tests.some(t => t(item)) : tests.every(t => t(item))) : true;
    if (res) { if (execCmd) hits.push(path); else o += path + (p0 ? '\0' : '\n'); }
    if (node.t === 'd') { if (!this.can(node, 'r') || !this.can(node, 'x')) { e += "find: '" + path + "': Permiso denegado\n"; return; }
      [...node.ent.keys()].sort().forEach(k => walk(this.fs.ino[node.ent.get(k)], (path === '/' ? '' : path) + '/' + k, k)); }
  };
  paths.forEach(p => { const r = this.resolve(this.abs(p)); if (r.err) { e += "find: '" + p + "': " + EMSG[r.err] + '\n'; return; } walk(r.node, p === '/' ? '/' : p.replace(/\/$/, ''), p.split('/').pop()); });
  if (execCmd) { const runOne = w => { const r = this.exec(w, null); o += r.o || ''; e += r.e || ''; };
    if (execCmd.plus) { if (hits.length) runOne([].concat(...execCmd.w.map(x => (x === '{}' ? hits : [x])))); } else hits.forEach(h => runOne(execCmd.w.map(x => x.split('{}').join(h)))); }
  return { o, e, c: e ? 1 : 0 };
};
C.cambia = function (a) {
  if (a.length < 3) return er('Uso: ./cambia fich c1 c2\n');
  const r = this.resolve(this.abs(a[0])); if (r.err || r.node.t !== 'f' || !this.can(r.node, 'r') || !this.can(r.node, 'w')) return er("Error: No se pudo abrir el fichero '" + a[0] + "'\n");
  r.node.data = r.node.data.split(a[1]).join(a[2]); return ok("Reemplazo completado con éxito en el fichero '" + a[0] + "'.\n");
};
C.sh = function (a) { if (!a.length) return ok('(sh interactivo no disponible en el simulador)\n'); const r = this.resolve(this.abs(a[0])); if (r.err) return er('sh: 0: no se puede abrir ' + a[0] + ': ' + EMSG[r.err] + '\n'); if (!this.can(r.node, 'r')) return er('sh: 0: no se puede abrir ' + a[0] + ': Permiso denegado\n'); return this.script(r.node.data); };
C.bash = C.sh;
C.systemctl = function (a) { return a[0] === 'get-default' ? ok('graphical.target\n') : er('(simulador) solo admite: systemctl get-default\n'); };

S.needRoot = function () { if (this.U[this.user].uid === 0) return null; return er('E: No se pudo abrir el fichero de bloqueo «/var/lib/dpkg/lock-frontend» - open (13: Permiso denegado)\nE: No se pudo obtener el bloqueo de la interfaz de dpkg (/var/lib/dpkg/lock-frontend). ¿Es usted root?\n'); };
const READ = 'Leyendo lista de paquetes... Hecho\nCreando árbol de dependencias... Hecho\nLeyendo la información de estado... Hecho\n';
S.depsOf = function (name, acc) { acc = acc || []; (this.pkgs[name] ? this.pkgs[name].deps : []).forEach(d => { if (!acc.includes(d)) { acc.push(d); this.depsOf(d, acc); } }); return acc; };
S.installFiles = function (p) { if (p.name === 'tcsh') { const sf = this.q.node(this, '/etc/shells'); if (sf && !sf.data.includes('/bin/tcsh')) sf.data += '/bin/tcsh\n/usr/bin/tcsh\n'; } this._as(0, () => p.files.forEach(f => { const dirp = f.slice(0, f.lastIndexOf('/')); C.mkdir.call(this, ['-p', dirp]); const pr = this.parentOf(f); if (!pr.err && !pr.dir.ent.has(pr.name)) { const n = this._mkfile(pr.dir, pr.name, /bin\/|games\//.test(f) ? 0o755 : 0o644); n.data = /bin\/|games\//.test(f) ? '\x7fELF' : ''; } })); };
S.removeFiles = function (p, purge) { if (p.name === 'tcsh') { const sf = this.q.node(this, '/etc/shells'); if (sf) sf.data = sf.data.replace('/bin/tcsh\n/usr/bin/tcsh\n', ''); } this._as(0, () => p.files.forEach(f => { if (!purge && p.conf.includes(f)) return; const pr = this.parentOf(f); if (!pr.err && pr.dir.ent.has(pr.name)) this.fs.unlink(pr.dir, pr.name); })); };
S.aptInstall = function (names, f) {
  let o = READ; const clean = names.map(n => n.replace(/^.*\//, '').replace(/_.*$/, ''));
  const unk = clean.find(n => !this.pkgs[n]);
  if (unk) return er(o + 'E: No se ha podido localizar el paquete ' + unk + '\n');
  if ((f.f || f['fix-broken']) && !names.length) {
    const broken = Object.values(this.pkgs).filter(p => p.st === 'iU'); if (!broken.length) return ok(o + '0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n');
    const need = []; broken.forEach(b => this.depsOf(b.name).forEach(d => { if (this.pkgs[d].st[1] !== 'i' && !need.includes(d)) need.push(d); }));
    o += 'Corrigiendo dependencias... Hecho\nSe instalarán los siguientes paquetes adicionales:\n  ' + need.join(' ') + '\n';
    need.forEach(d => { this.pkgs[d].st = 'ii'; this.pkgs[d].auto = true; this.installFiles(this.pkgs[d]); o += 'Configurando ' + d + ' (' + this.pkgs[d].ver + ') ...\n'; });
    broken.forEach(b => { b.st = 'ii'; o += 'Configurando ' + b.name + ' (' + b.ver + ') ...\n'; }); return ok(o);
  }
  if (!names.length) return ok(o + '0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n');
  const want = clean;
  const already = want.filter(n => this.pkgs[n].st[1] === 'i' && !f.reinstall);
  const extra = []; want.forEach(n => this.depsOf(n).forEach(d => { if (this.pkgs[d].st[1] !== 'i' && !want.includes(d) && !extra.includes(d)) extra.push(d); }));
  const newp = want.filter(n => this.pkgs[n].st[1] !== 'i' || f.reinstall);
  already.forEach(n => { o += n + ' ya está en su versión más reciente (' + this.pkgs[n].ver + ').\n'; if (this.pkgs[n].auto) { this.pkgs[n].auto = false; o += 'fijado ' + n + ' como instalado manualmente.\n'; } });
  if (!newp.length) return ok(o + '0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n');
  if (extra.length) o += 'Se instalarán los siguientes paquetes adicionales:\n  ' + extra.join(' ') + '\n';
  const sug = want.map(n => this.pkgs[n].rec).flat().filter(x => x && this.pkgs[x] && this.pkgs[x].st[1] !== 'i'); if (sug.length) o += 'Paquetes sugeridos:\n  ' + sug.join(' ') + '\n';
  const all = extra.concat(newp);
  if (f.reinstall) o += '0 actualizados, 0 nuevos se instalarán, ' + newp.length + ' reinstalados, 0 para eliminar y 0 no actualizados.\n';
  else o += 'Se instalarán los siguientes paquetes NUEVOS:\n  ' + all.slice().sort().join(' ') + '\n0 actualizados, ' + all.length + ' nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n';
  const kb = all.reduce((s, n) => s + this.pkgs[n].size, 0);
  o += 'Se necesita descargar ' + Math.round(kb / 3) + ' kB de archivos.\nSe utilizarán ' + (kb / 1000).toFixed(1).replace('.', ',') + ' MB de espacio de disco adicional después de esta operación.\n';
  if (extra.length && !f.y && !f.yes && !f['assume-yes']) o += '¿Desea continuar? [S/n] S\n';
  all.forEach((n, i) => { o += 'Des:' + (i + 1) + ' http://archive.ubuntu.com/ubuntu noble/' + (this.pkgs[n].sec.startsWith('universe') ? 'universe' : 'main') + ' amd64 ' + n + ' ' + this.pkgs[n].arch + ' ' + this.pkgs[n].ver + '\n'; });
  if (f.d || f['download-only']) {
    this._as(0, () => { const d = this.resolve('/var/cache/apt/archives').node; all.forEach(n => { const fn = n + '_' + this.pkgs[n].ver.replace(/^\d+:/, '') + '_' + this.pkgs[n].arch + '.deb'; if (!d.ent.has(fn)) this._mkfile(d, fn, 0o644); }); });
    return ok(o + 'Descarga completa y en modo de sólo descarga\n');
  }
  all.forEach(n => { const p = this.pkgs[n]; o += 'Seleccionando el paquete ' + n + ' previamente no seleccionado.\nDesempaquetando ' + n + ' (' + p.ver + ') ...\n'; });
  all.forEach(n => { const p = this.pkgs[n]; p.st = 'ii'; p.auto = extra.includes(n); this.installFiles(p); o += 'Configurando ' + n + ' (' + p.ver + ') ...\n'; });
  o += 'Procesando disparadores para man-db (2.12.0-4build2) ...\n';
  return ok(o);
};
S.autoOrphans = function () { const need = new Set(); Object.values(this.pkgs).forEach(p => { if (p.st[1] === 'i' && !p.auto) this.depsOf(p.name).forEach(d => need.add(d)); }); return Object.values(this.pkgs).filter(p => p.auto && p.st[1] === 'i' && !need.has(p.name)).map(p => p.name); };
S.aptRemove = function (names, f, purge) {
  let o = READ; const unk = names.find(n => !this.pkgs[n]); if (unk) return er(o + 'E: No se ha podido localizar el paquete ' + unk + '\n');
  const tgt = names.filter(n => this.pkgs[n].st[1] === 'i' || this.pkgs[n].st[1] === 'U' || (purge && this.pkgs[n].st === 'rc'));
  names.filter(n => !tgt.includes(n)).forEach(n => { o += 'El paquete «' + n + '» no está instalado, no se eliminará\n'; });
  if (!tgt.length) return ok(o + '0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n');
  const dependants = Object.values(this.pkgs).filter(p => p.st[1] === 'i' && !tgt.includes(p.name) && p.deps.some(d => tgt.includes(d)));
  const save = tgt.map(n => this.pkgs[n].st); tgt.forEach(n => { this.pkgs[n].st = 'rc'; }); const orph = this.autoOrphans(); tgt.forEach((n, i) => { this.pkgs[n].st = save[i]; });
  if (orph.length) o += 'Los paquetes indicados a continuación se instalaron de forma automática y ya no son necesarios.\n  ' + orph.join(' ') + '\nUtilice «sudo apt autoremove» para eliminarlos.\n';
  const rmList = tgt.concat(dependants.map(p => p.name));
  o += 'Los siguientes paquetes se ELIMINARÁN:\n  ' + rmList.map(n => n + (purge ? '*' : '')).join(' ') + '\n0 actualizados, 0 nuevos se instalarán, ' + rmList.length + ' para eliminar y 0 no actualizados.\nSe liberarán ' + rmList.reduce((s, n) => s + this.pkgs[n].size, 0) + ' kB después de esta operación.\n';
  if (!f.y && !f.yes && !f['assume-yes']) o += '¿Desea continuar? [S/n] S\n';
  rmList.forEach(n => { const p = this.pkgs[n]; o += (p.st === 'rc' ? '' : 'Desinstalando ' + n + ' (' + p.ver + ') ...\n') + (purge ? 'Purgando ficheros de configuración de ' + n + ' (' + p.ver + ') ...\n' : ''); this.removeFiles(p, purge);
    p.st = purge || (!p.conf.length && n !== 'zsh') ? 'un' : 'rc'; if (n === 'zsh') this._ranZsh = true; });
  o += 'Procesando disparadores para man-db (2.12.0-4build2) ...\n';
  return ok(o);
};
S.dpkgHeader = function () { return 'Deseado=desconocido(U)/Instalar/eliminaR/Purgar/retener(H)\n| Estado=No/Inst/ficheros-Conf/desempaqUetado/medio-conF/medio-inst(H)/espera-disparo(W)/pendienTe-disparo\n|/ Err?=(ninguno)/requiere-Reinst (Estado,Err: mayúsc.=malo)\n||/ Nombre           Versión          Arquitectura Descripción\n+++-================-================-============-=================================\n'; };
S.aptCmd = function (args) {
  const { f, rest } = flags(args); const act = rest[0]; const names = rest.slice(1);
  const mod = ['install', 'remove', 'purge', 'update', 'upgrade', 'dist-upgrade', 'full-upgrade', 'autoremove'];
  if (!act) return ok('apt 2.8.3 (amd64)\nUso: apt [opciones] orden\n\nÓrdenes más usadas:\n  list - lista paquetes\n  search - busca en descripciones\n  show - muestra detalles\n  install - instala paquetes\n  remove - elimina paquetes\n  autoremove - elimina paquetes que ya no se necesitan\n  update - actualiza la lista de paquetes disponibles\n  upgrade - actualiza el sistema\n  full-upgrade - actualiza el sistema (puede eliminar paquetes)\n');
  if (mod.includes(act)) { const nr = this.needRoot(); if (nr) return nr; }
  const P = this.pkgs;
  switch (act) {
    case 'update': this.updated = true; return ok('Obj:1 http://security.ubuntu.com/ubuntu noble-security InRelease\nObj:2 http://archive.ubuntu.com/ubuntu noble InRelease\nObj:3 http://archive.ubuntu.com/ubuntu noble-updates InRelease\nObj:4 http://archive.ubuntu.com/ubuntu noble-backports InRelease\n' + READ + (this.upg.length ? 'Se pueden actualizar ' + this.upg.length + ' paquetes. Ejecute «apt list --upgradable» para verlos.\n' : 'Todos los paquetes están actualizados.\n'));
    case 'upgrade': case 'dist-upgrade': case 'full-upgrade': { this.upgraded = act; const U = this.upg; this.upg = []; if (!U.length) return ok(READ + 'Calculando la actualización... Hecho\n0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n');
      return ok(READ + 'Calculando la actualización... Hecho\nSe actualizarán los siguientes paquetes:\n  ' + U.map(x => x[0]).join(' ') + '\n' + U.length + ' actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\nSe necesita descargar ' + (U.length * 7.3).toFixed(1).replace('.', ',') + ' MB de archivos.\n' + (f.y || f.yes ? '' : '¿Desea continuar? [S/n] S\n') + U.map((x, i) => 'Des:' + (i + 1) + ' http://archive.ubuntu.com/ubuntu noble-updates/main amd64 ' + x[0] + ' amd64 ' + x[1]).join('\n') + '\n' + U.map(x => 'Configurando ' + x[0] + ' (' + x[1] + ') ...').join('\n') + '\nProcesando disparadores para man-db (2.12.0-4build2) ...\n'); }
    case 'install': return this.aptInstall(names, f);
    case 'remove': return this.aptRemove(names, f, !!f.purge);
    case 'purge': return this.aptRemove(names, f, true);
    case 'autoremove': { const orph = this.autoOrphans(); const residual = f.purge ? Object.values(P).filter(p => p.st === 'rc' && p.auto) : [];
      if (!orph.length && !residual.length) return ok(READ + '0 actualizados, 0 nuevos se instalarán, 0 para eliminar y 0 no actualizados.\n');
      let o = READ + 'Los siguientes paquetes se ELIMINARÁN:\n  ' + orph.concat(residual.map(p => p.name)).join(' ') + '\n0 actualizados, 0 nuevos se instalarán, ' + (orph.length + residual.length) + ' para eliminar y 0 no actualizados.\n¿Desea continuar? [S/n] S\n';
      orph.forEach(n => { const p = P[n]; o += 'Desinstalando ' + n + ' (' + p.ver + ') ...\n' + (f.purge ? 'Purgando ficheros de configuración de ' + n + ' ...\n' : ''); this.removeFiles(p, f.purge); p.st = f.purge || !p.conf.length ? 'un' : 'rc'; });
      residual.forEach(p => { this.removeFiles(p, true); p.st = 'un'; });
      return ok(o); }
    case 'list': { if (f.upgradable) return ok('Listando... Hecho\n' + this.upg.map(x => x[0] + '/noble-updates ' + x[1] + ' amd64 [actualizable desde: ' + x[1].replace(/\d+$/, d => Math.max(0, d - 1)) + ']').join('\n') + (this.upg.length ? '\n' : '')); let L = Object.values(P); if (f.installed || f.i) L = L.filter(p => p.st[1] === 'i'); if (names[0]) { const re = globRe(names[0]); L = L.filter(p => re.test(p.name)); }
      return ok('Listando... Hecho\n' + L.sort((a, b) => a.name.localeCompare(b.name)).map(p => p.name + '/noble,' + (p.st[1] === 'i' ? 'now ' : '') + p.ver + ' ' + p.arch + (p.st[1] === 'i' ? (p.auto ? ' [instalado, automático]' : ' [instalado]') : p.st === 'rc' ? ' [configuración-residual]' : '')).join('\n') + '\n'); }
    case 'search': { const t = (names[0] || '').toLowerCase(); const L = Object.values(P).filter(p => p.name.includes(t) || p.desc.toLowerCase().includes(t));
      return ok('Ordenando... Hecho\nBúsqueda en todo el texto... Hecho\n' + L.map(p => p.name + '/noble ' + p.ver + ' ' + p.arch + (p.st[1] === 'i' ? ' [instalado]' : '') + '\n  ' + p.desc + '\n').join('\n')); }
    case 'show': { const p = P[names[0]]; if (!p) return er('N: No se ha podido localizar el paquete ' + names[0] + '\nE: No se encontró ningún paquete\n');
      return ok('Package: ' + p.name + '\nVersion: ' + p.ver + '\nPriority: optional\nSection: ' + p.sec + '\nOrigin: Ubuntu\nMaintainer: Ubuntu Developers <ubuntu-devel-discuss@lists.ubuntu.com>\nInstalled-Size: ' + p.size + ' kB\n' + (p.deps.length ? 'Depends: ' + p.deps.join(', ') + '\n' : '') + (p.rec.length ? 'Recommends: ' + p.rec.join(', ') + '\n' : '') + (p.home ? 'Homepage: ' + p.home + '\n' : '') + 'APT-Sources: http://archive.ubuntu.com/ubuntu noble/' + (p.sec.startsWith('universe') ? 'universe' : 'main') + ' amd64 Packages\nDescription: ' + p.desc + '\n'); }
    case 'policy': { const p = P[names[0]]; if (!p) return er('N: No se ha podido localizar el paquete ' + names[0] + '\n');
      return ok(p.name + ':\n  Instalados: ' + (p.st[1] === 'i' ? p.ver : '(ninguno)') + '\n  Candidato:  ' + p.ver + '\n  Tabla de versión:\n ' + (p.st[1] === 'i' ? '***' : '   ') + ' ' + p.ver + ' 500\n        500 http://archive.ubuntu.com/ubuntu noble/' + (p.sec.startsWith('universe') ? 'universe' : 'main') + ' amd64 Packages\n'); }
    default: return er('E: Operación ' + act + ' no válida\n');
  }
};
C.apt = function (a) { return this.aptCmd(a); };
C['apt-get'] = function (a) { return this.aptCmd(a); };
C['apt-mark'] = function (a) { const nr = this.needRoot(); if (nr && a[0] !== 'showhold') return nr; const p = this.pkgs[a[1]]; if (a[0] === 'hold' && p) { p.st = 'h' + p.st[1]; return ok(a[1] + ' fijado como retenido.\n'); } if (a[0] === 'unhold' && p) { p.st = 'i' + p.st[1]; return ok('Se ha cancelado la retención de ' + a[1] + '.\n'); } return er('E: uso: apt-mark hold|unhold paquete\n'); };
C.dpkg = function (args) {
  const P = this.pkgs; const a0 = args[0]; const rest = args.slice(1);
  const row = p => p.st.padEnd(3) + p.name.padEnd(17) + p.ver.slice(0, 16).padEnd(17) + p.arch.padEnd(13) + p.desc;
  if (a0 === '-l' || a0 === '--list') {
    if (!rest.length) return ok(this.dpkgHeader() + Object.values(P).filter(p => p.st !== 'un').sort((a, b) => a.name.localeCompare(b.name)).map(row).join('\n') + '\n');
    let o = '', e = '';
    rest.forEach(pt => { const re = globRe(pt); const L = Object.values(P).filter(p => re.test(p.name) && p.st !== 'un');
      if (!L.length) e += 'dpkg-query: no se ha encontrado ningún paquete que corresponda con ' + pt + '.\n'; else o += L.map(row).join('\n') + '\n'; });
    return { o: o ? this.dpkgHeader() + o : '', e, c: e ? 1 : 0 };
  }
  if (a0 === '-L' || a0 === '--listfiles') { const p = P[rest[0]]; if (!p || p.st === 'un') return er("dpkg-query: el paquete `" + rest[0] + "' no está instalado.\nUse dpkg --contents (= dpkg-deb --contents) to list archive files contents.\n");
    const fl = p.st === 'rc' ? p.conf : p.files; const dirs = new Set(['/.']); fl.forEach(f => { const parts = f.split('/'); for (let i = 2; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/')); });
    return ok([...dirs].concat(fl).join('\n') + '\n'); }
  if (a0 === '-s' || a0 === '--status') { const p = P[rest[0]]; if (!p || p.st === 'un') return er("dpkg-query: el paquete «" + rest[0] + "» no está instalado y no hay información disponible.\n");
    const status = { ii: 'install ok installed', rc: 'deinstall ok config-files', hi: 'hold ok installed', iU: 'install ok unpacked' }[p.st] || p.st;
    return ok('Package: ' + p.name + '\nStatus: ' + status + '\nPriority: optional\nSection: ' + p.sec.replace('universe/', '') + '\nInstalled-Size: ' + p.size + '\nMaintainer: Ubuntu Developers <ubuntu-devel-discuss@lists.ubuntu.com>\nArchitecture: ' + p.arch + '\nVersion: ' + p.ver + '\n' + (p.deps.length ? 'Depends: ' + p.deps.join(', ') + '\n' : '') + (p.rec.length ? 'Recommends: ' + p.rec.join(', ') + '\n' : '') + 'Description: ' + p.desc + '\n' + (p.home ? 'Homepage: ' + p.home + '\n' : '')); }
  if (a0 === '-V' || a0 === '--verify') return ok('');
  if (a0 === '-i' || a0 === '--install') { const nr = this.needRoot(); if (nr) return nr; const fn = rest[0] || ''; const r = this.resolve(this.abs(fn)); if (r.err) return er("dpkg: error al procesar el archivo «" + fn + "» (--install):\n no se pudo acceder al archivo: " + EMSG[r.err] + '\n');
    const name = fn.split('/').pop().replace(/_.*$/, ''); const p = P[name]; if (!p) return er('dpkg: error: el archivo no es un paquete Debian válido\n');
    const miss = p.deps.filter(d => P[d].st[1] !== 'i');
    const o = 'Seleccionando el paquete ' + name + ' previamente no seleccionado.\nDesempaquetando ' + name + ' (' + p.ver + ') ...\n';
    if (miss.length) { p.st = 'iU'; this.installFiles(p); return { o, e: 'dpkg: problemas de dependencias impiden la configuración de ' + name + ':\n ' + name + ' depende de ' + miss.join(', ') + '; sin embargo:\n  El paquete `' + miss[0] + "' no está instalado.\nSe encontraron errores al procesar:\n " + name + '\n', c: 1 }; }
    p.st = 'ii'; this.installFiles(p); return ok(o + 'Configurando ' + name + ' (' + p.ver + ') ...\n'); }
  if (a0 === '-r' || a0 === '-P') { const nr = this.needRoot(); if (nr) return nr; return this.aptRemove(rest, { y: true }, a0 === '-P'); }
  return er('dpkg: necesita una opción que especifique la acción a realizar\nEscriba dpkg --help para obtener ayuda.\n');
};
C['dpkg-query'] = C.dpkg;
S.pkgRun = function (p, cmd, args) {
  if (cmd === 'zsh' || cmd === 'zsh5') return ok((cmd === 'zsh5' ? 'zsh5 desaparecerá en futuras versiones de Ubuntu; use zsh.\n' : '') + 'This is the Z Shell configuration function for new users,\nzsh-newuser-install.\n(q) Quit and do nothing.\n--- Type one of the keys in parentheses --- q\nso-lab01% (el simulador te devuelve a bash)\n');
  if (cmd === 'cowsay') { const t = args.join(' ') || 'muu'; return ok(' ' + '_'.repeat(t.length + 2) + '\n< ' + t + ' >\n ' + '-'.repeat(t.length + 2) + '\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||\n'); }
  if (cmd === 'sl') return ok('      ====        ________                ___________\n  _D _|  |_______/        \\__I_I_____===__|_________|\n   |(_)---  |   H\\________/ |   |        =|___ ___|\n   /     |  |   H  |  |     |   |         ||_| |_||\n  |      |  |   H  |__--------------------| [___] |\n');
  if (cmd === 'neofetch') return ok('alumno@so-lab01\n---------------\nOS: Ubuntu 24.04.5 LTS x86_64\nKernel: 6.8.0-45-generic\nShell: bash 5.2.21\n');
  if (cmd === 'finger') { const n = args[0] || this.user; const u = this.uget(n); if (!u) return er('finger: ' + n + ': no such user.\n'); return ok('Login: ' + u.name.padEnd(24) + 'Name: ' + u.gecos.split(',')[0] + '\nDirectory: ' + u.home.padEnd(20) + 'Shell: ' + u.shell + '\nNever logged in.\nNo mail.\nNo Plan.\n'); }
  if (cmd === 'pwgen') return ok('ahJ4eiph Ohw2ieGh quo3Eexo uY7ohpee Ietai4ai eeT9ooch\nzeiN8Ail aiV6shoo Goh0eiCh ohB3eeba wae7Ahbo Ux2ahyie\n');
  if (cmd === 'tcsh') return ok('(el simulador te devuelve a bash)\n');
  if (cmd === 'fortune') return ok('Lo que se aprende con esfuerzo se olvida despacio.\n');
  if (cmd === 'batcat') return C.cat.call(this, args);
  if (cmd === 'curl') return ok(args.join(' ').includes('wttr.in') ? 'El tiempo en Jaén: soleado, 24 °C\n' : '(simulador) sin red\n');
  if (cmd === 'nmap') return ok('Starting Nmap 7.94 ( https://nmap.org )\nNmap done: 1 IP address (1 host up)\n');
  if (cmd === 'asciiquarium') return ok('  ><(((º>     ~  ~   <º)))><\n       ~    ><>        ~\n');
  return ok('');
};

/* ---------- cuentas: /etc/passwd, /etc/shadow, /etc/group, /etc/gshadow (P06) ---------- */
const DAY0 = 20729; /* 3 de octubre de 2026, la fecha de la práctica */
const SYSU = [['root', 0, 0, 'root', '/root', '/bin/bash'], ['daemon', 1, 1, 'daemon', '/usr/sbin', '/usr/sbin/nologin'], ['bin', 2, 2, 'bin', '/bin', '/usr/sbin/nologin'], ['sys', 3, 3, 'sys', '/dev', '/usr/sbin/nologin'], ['sync', 4, 65534, 'sync', '/bin', '/bin/sync'], ['games', 5, 60, 'games', '/usr/games', '/usr/sbin/nologin'], ['man', 6, 12, 'man', '/var/cache/man', '/usr/sbin/nologin'], ['lp', 7, 7, 'lp', '/var/spool/lpd', '/usr/sbin/nologin'], ['mail', 8, 8, 'mail', '/var/mail', '/usr/sbin/nologin'], ['proxy', 13, 13, 'proxy', '/bin', '/usr/sbin/nologin'], ['www-data', 33, 33, 'www-data', '/var/www', '/usr/sbin/nologin'], ['nobody', 65534, 65534, 'nobody', '/nonexistent', '/usr/sbin/nologin'], ['messagebus', 100, 102, '', '/nonexistent', '/usr/sbin/nologin'], ['syslog', 101, 103, '', '/nonexistent', '/usr/sbin/nologin'], ['tss', 106, 111, 'TPM software stack,,,', '/var/lib/tpm', '/bin/false'], ['alumno', 1000, 1000, 'Alumno,,,', '/home/alumno', '/bin/bash'], ['alumno2', 1001, 1001, 'Alumno2,,,', '/home/alumno2', '/bin/bash']];
const SYSG = [['root', 0], ['daemon', 1], ['bin', 2], ['sys', 3], ['adm', 4, 'syslog,alumno'], ['tty', 5], ['disk', 6], ['lp', 7], ['mail', 8], ['man', 12], ['proxy', 13], ['dialout', 20], ['cdrom', 24, 'alumno'], ['sudo', 27, 'alumno'], ['audio', 29], ['dip', 30, 'alumno'], ['www-data', 33], ['shadow', 42], ['video', 44], ['plugdev', 46, 'alumno'], ['games', 60], ['users', 100, 'alumno'], ['messagebus', 102], ['syslog', 103], ['tss', 111], ['nogroup', 65534], ['alumno', 1000], ['alumno2', 1001]];
function hashPw(name, n) { let h = 0; const s = name + ':' + (n || 0); for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; const A = './0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; let o = ''; for (let i = 0; i < 65; i++) { h = (h * 1103515245 + 12345) >>> 0; o += A[(h >>> 16) % 64]; } return '$y$j9T$' + o.slice(0, 22) + '$' + o.slice(22); }
function newAcc() {
  const users = SYSU.map(u => ({ name: u[0], uid: u[1], gid: u[2], gecos: u[3], home: u[4], shell: u[5], pw: u[1] >= 1000 && u[1] < 65534 ? hashPw(u[0]) : '*', last: u[1] >= 1000 && u[1] < 65534 ? DAY0 : 20713, min: 0, max: 99999, warn: 7, inact: -1, exp: -1 }));
  const groups = SYSG.map(g => ({ name: g[0], gid: g[1], pw: g[1] >= 1000 && g[1] < 65534 ? '!' : '*', members: g[2] ? g[2].split(',') : [], admins: [] }));
  return { users, groups, pwn: 0 };
}
const MESC = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
function dayStr(d) { const t = new Date(d * 86400000); return MESC[t.getUTCMonth()] + ' ' + String(t.getUTCDate()).padStart(2, '0') + ', ' + t.getUTCFullYear(); }
function dayISO(d) { return new Date(d * 86400000).toISOString().slice(0, 10); }
function parseDay(s) { if (s == null) return NaN; if (/^-?\d+$/.test(s)) return parseInt(s, 10); const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(s); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : NaN; }
S.uget = function (n) { return this.acc.users.find(u => u.name === n) || null; };
S.gget = function (n) { return this.acc.groups.find(g => g.name === n) || null; };
S.gbyid = function (id) { return this.acc.groups.find(g => g.gid === id) || null; };
S.gref = function (s) { return /^\d+$/.test(s) ? this.gbyid(+s) : this.gget(s); };
S.acct = function (n) { return this.uget(n); }; S.grp = function (n) { return this.gget(n); };
S.groupsOf = function (name) { const u = this.uget(name); if (!u) return []; const out = []; const pg = this.gbyid(u.gid); out.push(pg || { name: String(u.gid), gid: u.gid }); this.acc.groups.forEach(g => { if (g.members.includes(name) && !out.includes(g)) out.push(g); }); return out; };
S.curGid = function () { return this.egid != null ? this.egid : this.U[this.user].gid; };
S.syncAcc = function () {
  const A = this.acc; this.U = {}; this.UN = {}; this.GN = {};
  A.users.forEach(u => { this.U[u.name] = u; if (this.UN[u.uid] == null) this.UN[u.uid] = u.name; });
  A.groups.forEach(g => { if (this.GN[g.gid] == null) this.GN[g.gid] = g.name; });
  const F = this._accF; if (!F) return;
  const opt = v => (v == null || v < 0 ? '' : String(v));
  F.passwd.data = A.users.map(u => [u.name, 'x', u.uid, u.gid, u.gecos, u.home, u.shell].join(':')).join('\n') + '\n';
  F.shadow.data = A.users.map(u => [u.name, u.pw, u.last, u.min, u.max, u.warn, opt(u.inact), opt(u.exp), ''].join(':')).join('\n') + '\n';
  F.group.data = A.groups.map(g => [g.name, 'x', g.gid, g.members.join(',')].join(':')).join('\n') + '\n';
  F.gshadow.data = A.groups.map(g => [g.name, g.pw, g.admins.join(','), g.members.join(',')].join(':')).join('\n') + '\n';
};
S.isRoot = function () { return !!this.U[this.user] && this.U[this.user].uid === 0; };
S.lockFail = function (cmd) { return { o: '', e: cmd + ': Permiso denegado.\n' + cmd + ': no se puede bloquear /etc/passwd; inténtelo de nuevo más tarde.\n', c: 1 }; };
S.validName = function (n) { return /^[A-Za-z0-9_.][A-Za-z0-9_.-]{0,31}\$?$/.test(n) && !/^\d+$/.test(n); };
S.nextId = function (kind, sys, want) {
  const used = new Set(kind === 'u' ? this.acc.users.map(u => u.uid) : this.acc.groups.map(g => g.gid));
  if (want != null && !used.has(want)) return want;
  if (sys) { for (let i = 999; i >= 100; i--) if (!used.has(i)) return i; }
  let mx = 999; used.forEach(i => { if (i >= 1000 && i <= 60000 && i > mx) mx = i; }); return mx + 1;
};
S.mkHome = function (u, skel) {
  return this._as(0, () => {
    const pr = this.parentOf(u.home); if (pr.err) return 'useradd: no se puede crear el directorio ' + u.home + '\n';
    if (pr.dir.ent.has(pr.name)) return 'useradd: aviso: el directorio personal ya existe.\nNo se copiará ningún fichero del directorio «skel» en él.\n';
    const d = this.fs.node('d', 0o750, u.uid, u.gid); this.fs.link(pr.dir, pr.name, d);
    const sk = this.resolve(skel || '/etc/skel');
    if (!sk.err && sk.node.t === 'd') sk.node.ent.forEach((ino, nm) => { const s = this.fs.ino[ino]; if (s.t === 'f') { const n = this.fs.node('f', s.mode, u.uid, u.gid); n.data = s.data; this.fs.link(d, nm, n); } });
    return '';
  });
};
S.chownTree = function (node, fn) { fn(node); if (node.t === 'd') node.ent.forEach(ino => { const n = this.fs.ino[ino]; if (n && n !== node) this.chownTree(n, fn); }); };
function argp(args, withVal) { const o = { _: [] }; for (let i = 0; i < args.length; i++) { const a = args[i]; if (/^--[\w-]+$/.test(a)) { o[a.slice(2)] = withVal.includes(a.slice(2)) ? args[++i] : true; continue; } if (/^-[A-Za-z]+$/.test(a)) { const cs = a.slice(1); for (let k = 0; k < cs.length; k++) { const c = cs[k]; if (withVal.includes(c)) { o[c] = k < cs.length - 1 ? cs.slice(k + 1) : args[++i]; break; } o[c] = true; } continue; } o._.push(a); } return o; }

C.useradd = function (args) {
  if (!this.isRoot()) return this.lockFail('useradd');
  const o = argp(args, ['c', 'd', 'e', 'f', 'g', 'G', 'k', 'p', 's', 'u']);
  const name = o._[0]; if (!name) return er('Modo de uso: useradd [opciones] USUARIO\n');
  if (!this.validName(name)) return { o: '', e: 'useradd: nombre de usuario «' + name + '» no válido\n', c: 3 };
  if (this.uget(name)) return { o: '', e: 'useradd: el usuario «' + name + '» ya existe\n', c: 9 };
  if (o.m && o.M) return { o: '', e: 'useradd: las opciones -m y -M son incompatibles\n', c: 2 };
  const uidW = o.u != null ? parseInt(o.u, 10) : null;
  if (o.o && uidW == null) return { o: '', e: 'useradd: la opción -o solo se permite junto con -u\n', c: 2 };
  if (uidW != null && !o.o && this.acc.users.some(u => u.uid === uidW)) return { o: '', e: 'useradd: el UID ' + uidW + ' no es único\n', c: 4 };
  let gid; const sup = [];
  if (o.g) { const g = this.gref(o.g); if (!g) return { o: '', e: 'useradd: el grupo «' + o.g + '» no existe\n', c: 6 }; gid = g.gid; }
  if (o.G) for (const gn of o.G.split(',')) { const g = this.gref(gn); if (!g) return { o: '', e: 'useradd: el grupo «' + gn + '» no existe\n', c: 6 }; sup.push(g); }
  if (o.e != null && isNaN(parseDay(o.e))) return { o: '', e: 'useradd: fecha «' + o.e + '» no válida\n', c: 3 };
  const uid = uidW != null ? uidW : this.nextId('u', o.r);
  if (gid == null) { if (o.N) gid = 100; else { if (this.gget(name)) return { o: '', e: 'useradd: el grupo ' + name + ' existe - si quiere añadir este usuario a ese grupo, utilice -g.\n', c: 9 }; gid = this.nextId('g', o.r, uid); this.acc.groups.push({ name, gid, pw: '!', members: [], admins: [] }); } }
  const u = { name, uid, gid, gecos: o.c || '', home: o.d || '/home/' + name, shell: o.s || '/bin/sh', pw: o.p || '!', last: DAY0, min: 0, max: 99999, warn: 7, inact: o.f != null ? parseInt(o.f, 10) : -1, exp: o.e != null ? parseDay(o.e) : -1 };
  this.acc.users.push(u); sup.forEach(g => { if (!g.members.includes(name)) g.members.push(name); });
  this.syncAcc();
  const e = o.m ? this.mkHome(u, o.k) : '';
  return { o: '', e, c: 0 };
};
C.adduser = function (args) {
  if (!this.isRoot()) return er('fatal: Solo root puede añadir un usuario o un grupo al sistema.\n');
  const o = argp(args, ['gecos', 'shell', 'home', 'uid', 'ingroup']);
  if (o._.length === 2) { const u = this.uget(o._[0]), g = this.gget(o._[1]); if (!u) return er("fatal: El usuario `" + o._[0] + "' no existe.\n"); if (!g) return er("fatal: El grupo `" + o._[1] + "' no existe.\n"); if (g.members.includes(u.name)) return ok("info: El usuario `" + u.name + "' ya es miembro de `" + g.name + "'.\n"); g.members.push(u.name); this.syncAcc(); return ok("info: Añadiendo al usuario `" + u.name + "' al grupo `" + g.name + "' ...\n"); }
  const name = o._[0]; if (!name) return er('fatal: Solo se permite un nombre.\n');
  if (o.group) { if (this.gget(name)) return er("fatal: El grupo `" + name + "' ya existe.\n"); const gid = this.nextId('g', false); this.acc.groups.push({ name, gid, pw: '!', members: [], admins: [] }); this.syncAcc(); return ok("info: Seleccionando un GID del rango 1000 a 59999 ...\ninfo: Añadiendo el grupo `" + name + "' (GID " + gid + ") ...\n"); }
  if (!/^[a-z][-a-z0-9_]*\$?$/.test(name)) return er('fatal: Introduzca un nombre de usuario que cumpla la expresión regular configurada en las variables de configuración NAME_REGEX[_SYSTEM]. Consulte las opciones «--allow-bad-names» y la página de manual relevante.\n');
  if (this.uget(name)) return er("fatal: El usuario `" + name + "' ya existe.\n");
  const uid = this.nextId('u', false); let gid, t = "info: Añadiendo el usuario `" + name + "' ...\ninfo: Seleccionando un UID/GID de rango 1000 a 59999 ...\n";
  if (o.ingroup) { const g = this.gget(o.ingroup); if (!g) return er("fatal: El grupo `" + o.ingroup + "' no existe.\n"); gid = g.gid; }
  else { gid = this.nextId('g', false, uid); this.acc.groups.push({ name, gid, pw: '!', members: [], admins: [] }); t += "info: Añadiendo el nuevo grupo `" + name + "' (" + gid + ") ...\n"; }
  const gec = typeof o.gecos === 'string' ? (o.gecos.includes(',') ? o.gecos : o.gecos + ',,,') : ',,,';
  const u = { name, uid, gid, gecos: gec, home: o.home || '/home/' + name, shell: o.shell || '/bin/bash', pw: hashPw(name, ++this.acc.pwn), last: DAY0, min: 0, max: 99999, warn: 7, inact: -1, exp: -1 };
  this.acc.users.push(u); this.syncAcc();
  t += "info: Adding new user `" + name + "' (" + uid + ") with group `" + this.GN[gid] + " (" + gid + ")' ...\ninfo: Creando el directorio personal `" + u.home + "' ...\ninfo: Copiando los ficheros desde `/etc/skel' ...\n"; this.mkHome(u);
  t += 'Nueva contraseña: \nVuelva a escribir la nueva contraseña: \npasswd: contraseña actualizada correctamente\n';
  if (typeof o.gecos !== 'string') t += 'Cambiando la información de usuario para ' + name + '\nIntroduzca el nuevo valor, o presione INTRO para el predeterminado\n\tNombre completo []: \n\tNúmero de habitación []: \n\tTeléfono del trabajo []: \n\tTeléfono de casa []: \n\tOtro []: \n¿Es correcta la información? [S/n] s\n';
  return ok(t);
};
C.passwd = function (args) {
  const o = argp(args, []); const me = this.user; const target = o._[0] || me; const u = this.uget(target);
  if (!u) return er('passwd: el usuario «' + target + '» no existe\n');
  const root = this.isRoot();
  if (!root && target !== me) return er('passwd: No puede ver ni modificar la información de la contraseña de ' + target + '.\n');
  if (!root && (o.l || o.u || o.d || o.e)) return er('passwd: Permiso denegado.\n');
  if (o.S) return ok(u.name + ' ' + (u.pw === '' ? 'NP' : /^[!*]/.test(u.pw) ? 'L' : 'P') + ' ' + dayISO(u.last) + ' ' + u.min + ' ' + u.max + ' ' + u.warn + ' ' + u.inact + '\n');
  let t = ''; const CH = 'passwd: información de caducidad de la contraseña cambiada.\n';
  if (o.d) { u.pw = ''; t = CH; }
  if (o.l) { if (!u.pw.startsWith('!')) u.pw = '!' + u.pw; t = CH; }
  if (o.u) { if (u.pw === '!') return { o: '', e: 'passwd: desbloquear la contraseña dejaría una cuenta sin contraseña.\nDebería establecer una contraseña con usermod -p para desbloquear la contraseña de esta cuenta.\n', c: 3 }; if (u.pw.startsWith('!')) u.pw = u.pw.slice(1); t = CH; }
  if (o.e) { u.last = 0; t = CH; }
  if (!t) { t = (root ? '' : 'Cambiando la contraseña de ' + me + '.\nContraseña actual: \n') + 'Nueva contraseña: \nVuelva a escribir la nueva contraseña: \npasswd: contraseña actualizada correctamente\n'; u.pw = hashPw(u.name, ++this.acc.pwn); u.last = DAY0; }
  this.syncAcc(); return ok(t);
};
C.usermod = function (args) {
  if (!this.isRoot()) return this.lockFail('usermod');
  const o = argp(args, ['c', 'd', 'e', 'f', 'g', 'G', 'l', 's', 'u', 'p']);
  const name = o._[0]; if (!name) return er('Modo de uso: usermod [opciones] USUARIO\n');
  const u = this.uget(name); if (!u) return { o: '', e: 'usermod: el usuario «' + name + '» no existe\n', c: 6 };
  if (o.a && o.G == null) return { o: '', e: 'usermod: la opción -a SOLO se permite junto con la opción -G\n', c: 2 };
  if (o.m && !o.d) return { o: '', e: 'usermod: la opción -m solo se permite junto con -d\n', c: 2 };
  if (o.l && o.l !== name && this.uget(o.l)) return { o: '', e: 'usermod: el usuario «' + o.l + '» ya existe\n', c: 9 };
  if (o.u != null && !o.o && this.acc.users.some(x => x !== u && x.uid === +o.u)) return { o: '', e: 'usermod: el UID «' + o.u + '» ya existe\n', c: 4 };
  let g = null, sup = null, w = '';
  if (o.g) { g = this.gref(o.g); if (!g) return { o: '', e: 'usermod: el grupo «' + o.g + '» no existe\n', c: 6 }; }
  if (o.G != null) { sup = []; for (const gn of o.G.split(',').filter(Boolean)) { const x = this.gref(gn); if (!x) return { o: '', e: 'usermod: el grupo «' + gn + '» no existe\n', c: 6 }; sup.push(x); } }
  if (o.c != null) u.gecos = o.c;
  if (o.s) { u.shell = o.s; if (this._as(0, () => this.resolve(o.s)).err) w += 'usermod: Aviso: falta el intérprete «' + o.s + '» o no es ejecutable\n'; }
  if (o.e != null) u.exp = o.e === '' || o.e === '-1' ? -1 : parseDay(o.e);
  if (o.f != null) u.inact = parseInt(o.f, 10);
  if (o.p) u.pw = o.p;
  if (g) { const old = u.gid; u.gid = g.gid; const h = this._as(0, () => this.resolve(u.home)); if (!h.err) this.chownTree(h.node, n => { if (n.gid === old) n.gid = g.gid; }); }
  if (sup) { const n = u.name; this.acc.groups.forEach(x => { const has = x.members.includes(n); if (sup.includes(x)) { if (!has) x.members.push(n); } else if (has && !o.a) x.members = x.members.filter(m => m !== n); }); }
  if (o.L && !u.pw.startsWith('!')) u.pw = '!' + u.pw;
  if (o.U) { if (u.pw === '!') w += 'usermod: desbloquear la contraseña del usuario dejaría una cuenta sin contraseña.\nDebería establecer una contraseña con usermod -p para desbloquearla.\n'; else if (u.pw.startsWith('!')) u.pw = u.pw.slice(1); }
  if (o.u != null) { const old = u.uid; u.uid = +o.u; const h = this._as(0, () => this.resolve(u.home)); if (!h.err) this.chownTree(h.node, n => { if (n.uid === old) n.uid = u.uid; }); }
  if (o.d) { const oldH = u.home; u.home = o.d;
    if (o.m) w += this._as(0, () => { const a = this.parentOf(oldH), b = this.parentOf(o.d); if (a.err || !a.dir.ent.has(a.name)) return ''; if (b.err) return 'usermod: no se puede mover el directorio «' + oldH + '» a «' + o.d + '»\n'; if (b.dir.ent.has(b.name)) return 'usermod: el directorio ' + o.d + ' ya existe\n'; const n = this.fs.ino[a.dir.ent.get(a.name)]; a.dir.ent.delete(a.name); this.fs.link(b.dir, b.name, n); return ''; }); }
  if (o.l) { this.acc.groups.forEach(x => { x.members = x.members.map(m => m === u.name ? o.l : m); x.admins = x.admins.map(m => m === u.name ? o.l : m); }); u.name = o.l; }
  this.syncAcc(); return { o: '', e: w, c: 0 };
};
C.userdel = function (args) {
  if (!this.isRoot()) return this.lockFail('userdel');
  const o = argp(args, []); const name = o._[0]; if (!name) return er('Modo de uso: userdel [opciones] USUARIO\n');
  const u = this.uget(name); if (!u) return { o: '', e: 'userdel: el usuario «' + name + '» no existe\n', c: 6 };
  if (!o.f && this.userStack.some(s => s.user === name)) return { o: '', e: 'userdel: el usuario ' + name + ' está conectado actualmente; proceso 2481\n', c: 8 };
  let e = '';
  this.acc.users = this.acc.users.filter(x => x !== u);
  this.acc.groups.forEach(g => { g.members = g.members.filter(m => m !== name); g.admins = g.admins.filter(m => m !== name); });
  const pg = this.gget(name);
  if (pg && pg.gid === u.gid) { if (this.acc.users.some(x => x.gid === pg.gid)) e += 'userdel: el grupo ' + name + ' no se ha eliminado porque es el grupo primario de otro usuario.\n'; else this.acc.groups = this.acc.groups.filter(g => g !== pg); }
  if (o.r) { e += 'userdel: no se encontró el buzón de correo de ' + name + ' (/var/mail/' + name + ')\n';
    this._as(0, () => { const pr = this.parentOf(u.home); if (!pr.err && pr.dir.ent.has(pr.name)) C.rm.call(this, ['-rf', u.home]); else e += 'userdel: no se encontró el directorio personal «' + u.home + '» de ' + name + '\n'; }); }
  this.syncAcc(); return { o: '', e, c: 0 };
};
C.deluser = function (args) {
  if (!this.isRoot()) return er('fatal: Solo root puede eliminar un usuario o grupo del sistema.\n');
  const o = argp(args, []); if (o._.length === 2) { const g = this.gget(o._[1]); if (!g || !g.members.includes(o._[0])) return er("fatal: El usuario `" + o._[0] + "' no es miembro del grupo `" + o._[1] + "'.\n"); g.members = g.members.filter(m => m !== o._[0]); this.syncAcc(); return ok("info: Eliminando al usuario `" + o._[0] + "' del grupo `" + o._[1] + "' ...\n"); }
  const r = C.userdel.call(this, (o['remove-home'] ? ['-r'] : []).concat(o._)); if (r.c) return r; return ok("info: Eliminando el usuario `" + o._[0] + "' ...\ninfo: Hecho.\n");
};
const GLOCK = cmd => ({ o: '', e: cmd + ': Permiso denegado.\n' + cmd + ': no se puede bloquear /etc/group; inténtelo de nuevo más tarde.\n', c: 10 });
C.groupadd = function (args) {
  if (!this.isRoot()) return GLOCK('groupadd');
  const o = argp(args, ['g']); const name = o._[0]; if (!name) return er('Modo de uso: groupadd [opciones] GRUPO\n');
  if (!this.validName(name)) return { o: '', e: 'groupadd: «' + name + '» no es un nombre de grupo válido\n', c: 3 };
  if (this.gget(name)) return { o: '', e: 'groupadd: el grupo «' + name + '» ya existe\n', c: 9 };
  if (o.o && o.g == null) return { o: '', e: 'groupadd: la opción -o solo se permite junto con -g\n', c: 2 };
  if (o.g != null && !o.o && this.gbyid(+o.g)) return { o: '', e: 'groupadd: el GID «' + o.g + '» ya existe\n', c: 4 };
  const gid = o.g != null ? +o.g : this.nextId('g', o.r);
  this.acc.groups.push({ name, gid, pw: '!', members: [], admins: [] }); this.syncAcc(); return ok();
};
C.groupmod = function (args) {
  if (!this.isRoot()) return GLOCK('groupmod');
  const o = argp(args, ['g', 'n']); const name = o._[0]; const g = name && this.gget(name);
  if (!g) return { o: '', e: 'groupmod: el grupo «' + name + '» no existe\n', c: 6 };
  if (o.n && this.gget(o.n)) return { o: '', e: 'groupmod: el grupo «' + o.n + '» ya existe\n', c: 9 };
  if (o.g != null && !o.o && this.acc.groups.some(x => x !== g && x.gid === +o.g)) return { o: '', e: 'groupmod: el GID «' + o.g + '» ya existe\n', c: 4 };
  if (o.g != null) { const old = g.gid; g.gid = +o.g; this.acc.users.forEach(u => { if (u.gid === old) u.gid = g.gid; }); }
  if (o.n) g.name = o.n;
  this.syncAcc(); return ok();
};
C.groupdel = function (args) {
  if (!this.isRoot()) return GLOCK('groupdel');
  const name = args.filter(a => !a.startsWith('-'))[0]; const g = name && this.gget(name);
  if (!g) return { o: '', e: 'groupdel: el grupo «' + name + '» no existe\n', c: 6 };
  const pu = this.acc.users.find(u => u.gid === g.gid); if (pu) return { o: '', e: 'groupdel: no se puede eliminar el grupo primario del usuario «' + pu.name + '»\n', c: 8 };
  this.acc.groups = this.acc.groups.filter(x => x !== g); this.syncAcc(); return ok();
};
C.gpasswd = function (args) {
  const o = argp(args, ['a', 'd', 'A', 'M']); const name = o._[0]; const g = name && this.gget(name);
  if (!g) return er('gpasswd: el grupo «' + name + '» no existe en /etc/group\n');
  const root = this.isRoot(), adm = g.admins.includes(this.user);
  if (!root && !adm) return er('gpasswd: Permiso denegado.\n');
  if ((o.A != null || o.M != null || o.R) && !root) return er('gpasswd: Permiso denegado.\n');
  if (o.a) { if (!this.uget(o.a)) return er('gpasswd: el usuario «' + o.a + '» no existe\n'); if (!g.members.includes(o.a)) g.members.push(o.a); this.syncAcc(); return ok('Añadiendo al usuario ' + o.a + ' al grupo ' + name + '\n'); }
  if (o.d) { if (!g.members.includes(o.d)) return { o: 'Eliminando al usuario ' + o.d + ' del grupo ' + name + '\n', e: 'gpasswd: el usuario «' + o.d + '» no es miembro de «' + name + '»\n', c: 3 }; g.members = g.members.filter(m => m !== o.d); this.syncAcc(); return ok('Eliminando al usuario ' + o.d + ' del grupo ' + name + '\n'); }
  if (o.A != null || o.M != null) { for (const n of ((o.A || '') + ',' + (o.M || '')).split(',').filter(Boolean)) if (!this.uget(n)) return er('gpasswd: el usuario «' + n + '» no existe\n'); if (o.A != null) g.admins = o.A.split(',').filter(Boolean); if (o.M != null) g.members = o.M.split(',').filter(Boolean); this.syncAcc(); return ok(); }
  if (o.r) { g.pw = ''; this.syncAcc(); return ok(); }
  if (o.R) { g.pw = '!'; this.syncAcc(); return ok(); }
  g.pw = '$6$' + hashPw(name, ++this.acc.pwn).slice(7, 60); this.syncAcc();
  return ok('Cambiando la contraseña del grupo ' + name + '\nNueva contraseña: \nVuelva a introducir la nueva contraseña: \n');
};
C.groups = function (args) {
  if (!args.length) { let gs = this.groupsOf(this.user); if (this.egid != null) { const e = this.gbyid(this.egid); if (e) gs = [e].concat(gs.filter(x => x !== e)); } return ok(gs.map(g => g.name).join(' ') + '\n'); }
  let o = '', e = ''; args.forEach(n => { if (!this.uget(n)) e += 'groups: «' + n + '»: no existe ese usuario\n'; else o += n + ' : ' + this.groupsOf(n).map(g => g.name).join(' ') + '\n'; });
  return { o, e, c: e ? 1 : 0 };
};
C.id = function (args) {
  const { f, rest } = flags(args); const name = rest[0] || this.user; const u = this.uget(name);
  if (!u) return er('id: «' + name + '»: no existe ese usuario\n');
  const gs = this.groupsOf(name); let gid = u.gid;
  if (!rest[0] && this.egid != null) { gid = this.egid; const e = this.gbyid(gid); if (e && !gs.includes(e)) gs.push(e); }
  const gn = id => (this.GN[id] != null ? this.GN[id] : String(id));
  if (f.u) return ok((f.n ? u.name : u.uid) + '\n');
  if (f.g) return ok((f.n ? gn(gid) : gid) + '\n');
  if (f.G) return ok(gs.map(g => (f.n ? g.name : g.gid)).join(' ') + '\n');
  return ok('uid=' + u.uid + '(' + u.name + ') gid=' + gid + '(' + gn(gid) + ') grupos=' + gs.map(g => g.gid + '(' + g.name + ')').join(',') + '\n');
};
C.chage = function (args) {
  const o = argp(args, ['m', 'M', 'd', 'I', 'E', 'W']); const name = o._[0]; const u = name && this.uget(name);
  if (!name) return er('Modo de uso: chage [opciones] USUARIO\n');
  if (!u) return er('chage: el usuario «' + name + '» no existe en /etc/passwd\n');
  const root = this.isRoot(); const keys = Object.keys(o).filter(k => k !== '_');
  if (!root && !(o.l && name === this.user && keys.length === 1)) return er('chage: Permiso denegado.\n');
  if (o.l) {
    const fin = u.max < 99999 && u.last > 0, never = 'nunca', must = 'se debe cambiar la contraseña';
    return ok('Último cambio de contraseña: ' + (u.last === 0 ? must : dayStr(u.last)) + '\nLa contraseña caduca: ' + (u.last === 0 ? must : fin ? dayStr(u.last + u.max) : never) + '\nContraseña inactiva: ' + (u.last === 0 ? must : fin && u.inact >= 0 ? dayStr(u.last + u.max + u.inact) : never) + '\nLa cuenta caduca: ' + (u.exp >= 0 ? dayStr(u.exp) : never) + '\nNúmero de días mínimo entre cambio de contraseña: ' + u.min + '\nNúmero de días máximo entre cambio de contraseña: ' + u.max + '\nNúmero de días de aviso antes de que caduque la contraseña: ' + u.warn + '\n');
  }
  if (!keys.length) return ok('Cambiando la información de caducidad para ' + name + '\nIntroduzca el nuevo valor, o presione INTRO para el predeterminado\n\n\tDuración mínima de la contraseña [' + u.min + ']: \n\tDuración máxima de la contraseña [' + u.max + ']: \n\tÚltimo cambio de contraseña (AAAA-MM-DD) [' + dayISO(u.last) + ']: \n\tAviso de caducidad de la contraseña [' + u.warn + ']: \n\tContraseña inactiva [' + u.inact + ']: \n\tFecha de caducidad de la cuenta (AAAA-MM-DD) [' + (u.exp >= 0 ? dayISO(u.exp) : -1) + ']: \n');
  const num = (v, k) => { const n = parseInt(v, 10); if (isNaN(n)) throw new Error('chage: número «' + v + '» no válido para -' + k); return n; };
  try {
    if (o.m != null) u.min = num(o.m, 'm'); if (o.M != null) u.max = num(o.M, 'M'); if (o.W != null) u.warn = num(o.W, 'W'); if (o.I != null) u.inact = num(o.I, 'I');
    if (o.d != null) { const d = parseDay(o.d); if (isNaN(d)) throw new Error('chage: fecha «' + o.d + '» no válida'); u.last = d; }
    if (o.E != null) { const d = o.E === '-1' ? -1 : parseDay(o.E); if (isNaN(d)) throw new Error('chage: fecha «' + o.E + '» no válida'); u.exp = d; }
  } catch (x) { return er(x.message + '\n'); }
  this.syncAcc(); return ok();
};
C.newgrp = function (args) {
  const gname = args.filter(a => a !== '-')[0]; const g = gname ? this.gget(gname) : this.gbyid(this.U[this.user].gid);
  if (!g) return er('newgrp: el grupo «' + gname + '» no existe.\n');
  const member = this.isRoot() || this.groupsOf(this.user).includes(g); let pre = '';
  if (!member) { if (!g.pw || /^[!*]/.test(g.pw)) return er('Contraseña: \nnewgrp: contraseña incorrecta para ' + g.name + '.\n'); pre = 'Contraseña: \n'; }
  this.userStack.push({ user: this.user, cwd: this.cwd, egid: this.egid }); this.egid = g.gid;
  return ok(pre + (this.groupsOf(this.user).some(x => x.name === 'sudo') ? 'To run a command as administrator (user "root"), use "sudo <command>".\nSee "man sudo_root" for details.\n\n' : ''));
};
C.su = function (a) {
  const dash = a.includes('-') || a.includes('-l') || a.includes('--login'); const name = a.filter(x => !/^-/.test(x))[0] || 'root'; const u = this.uget(name);
  if (!u) return er('su: el usuario ' + name + ' no existe o el método de autenticación del usuario no está disponible\n');
  const root = this.isRoot(); const pre = root ? '' : 'Contraseña: \n';
  if (!root && /^[!*]/.test(u.pw)) return er(pre + 'su: Fallo de autenticación\n');
  if (!root && u.exp >= 0 && u.exp <= DAY0) return er(pre + 'Su cuenta ha caducado; póngase en contacto con el administrador del sistema.\nsu: Fallo de autenticación\n');
  if (/nologin$/.test(u.shell)) return er(pre + 'This account is currently not available.\n');
  if (/\/false$/.test(u.shell)) return er(pre);
  this.userStack.push({ user: this.user, cwd: this.cwd, egid: this.egid, login: dash }); this.user = u.name; this.egid = null;
  if (dash) { const h = this.resolve(u.home); if (h.err || h.node.t !== 'd') { this.cwd = '/'; return ok(pre + 'su: aviso: no se puede cambiar al directorio ' + u.home + ': No existe el archivo o el directorio\n'); } this.cwd = u.home; }
  return ok(pre);
};
C.exit = function () { const s = this.userStack.pop(); if (!s) return ok('exit\n(en el simulador la sesión principal no se cierra)\n'); this.user = this.uget(s.user) ? s.user : 'alumno'; this.cwd = s.cwd; this.egid = s.egid != null ? s.egid : null; return ok(s.login ? 'cerrar sesión\n' : 'exit\n'); };
C.logout = C.exit;
C.who = function () { return ok('alumno   tty2         2026-10-03 09:58 (tty2)\n'); };
C.chown = function (args) {
  const { f, rest } = flags(args); if (rest.length < 2) return er('chown: falta un operando\n');
  const spec = rest[0]; const m = /^([^:]*)(?::(.*))?$/.exec(spec); let uid = null, gid = null;
  if (m[1]) { const u = /^\d+$/.test(m[1]) ? { uid: +m[1] } : this.uget(m[1]); if (!u) return er('chown: usuario inválido: «' + spec + '»\n'); uid = u.uid; }
  if (m[2]) { const g = this.gref(m[2]); if (!g && !/^\d+$/.test(m[2])) return er('chown: grupo inválido: «' + spec + '»\n'); gid = g ? g.gid : +m[2]; }
  else if (m[2] === '' && m[1]) { const u = this.uget(m[1]); if (u && u.gid != null) gid = u.gid; }
  let e = ''; const root = this.isRoot();
  rest.slice(1).forEach(t => { const r = this.resolve(this.abs(t), false); if (r.err) { e += "chown: no se puede acceder a '" + t + "': " + EMSG[r.err] + '\n'; return; }
    if (!root) { e += "chown: cambiando el propietario de '" + t + "': Operación no permitida\n"; return; }
    const ap = n => { if (uid != null) n.uid = uid; if (gid != null) n.gid = gid; }; if (f.R) this.chownTree(r.node, ap); else ap(r.node); });
  return { o: '', e, c: e ? 1 : 0 };
};
C.chgrp = function (args) {
  const { f, rest } = flags(args); if (rest.length < 2) return er('chgrp: falta un operando\n');
  const g = this.gref(rest[0]); if (!g && !/^\d+$/.test(rest[0])) return er('chgrp: grupo inválido: «' + rest[0] + '»\n'); const gid = g ? g.gid : +rest[0];
  let e = ''; const root = this.isRoot(); const me = this.U[this.user];
  rest.slice(1).forEach(t => { const r = this.resolve(this.abs(t), false); if (r.err) { e += "chgrp: no se puede acceder a '" + t + "': " + EMSG[r.err] + '\n'; return; }
    if (!root && (r.node.uid !== me.uid || !this.groupsOf(this.user).some(x => x.gid === gid))) { e += "chgrp: cambiando el grupo de '" + t + "': Operación no permitida\n"; return; }
    const ap = n => { n.gid = gid; }; if (f.R) this.chownTree(r.node, ap); else ap(r.node); });
  return { o: '', e, c: e ? 1 : 0 };
};
C.tar = function (args, stdin) {
  const o = argp(args, []); const arch = o._[0];
  if (!arch || !(o.c || o.t || o.x)) return er('tar: Debe especificar una de las opciones «-Acdtrux», «--delete» o «--test-label»\n');
  if (o.t || o.x) { const r = this.resolve(this.abs(arch)); if (r.err) return er('tar: ' + arch + ': No se puede open: ' + EMSG[r.err] + '\n'); if (!this.can(r.node, 'r')) return er('tar: ' + arch + ': No se puede open: Permiso denegado\n'); const ents = r.node.data.split('\n').slice(1).filter(Boolean).map(p => p.replace(/^\//, ''));
    if (o.x) { ents.forEach(p => { if (p.includes('/')) C.mkdir.call(this, ['-p', p.slice(0, p.lastIndexOf('/'))]); const pr = this.parentOf(this.abs(p)); if (!pr.err && !pr.dir.ent.has(pr.name) && this.can(pr.dir, 'w')) this._mkfile(pr.dir, pr.name, 0o666 & ~this.umask); }); return ok(o.v ? ents.join('\n') + '\n' : ''); }
    return ok(ents.join('\n') + '\n'); }
  let list = o._.slice(1);
  if (o.T) { const src = list.pop(); const data = src === '-' ? (stdin || '') : ((this.resolve(this.abs(src)).node || { data: '' }).data); list = data.split(o.null ? '\0' : '\n').concat(list).filter(Boolean); }
  let e = ''; const got = [];
  list.forEach(p => { const r = this.resolve(this.abs(p)); if (r.err) e += 'tar: ' + p + ': No se puede stat: ' + EMSG[r.err] + '\n'; else if (!this.can(r.node, 'r')) e += 'tar: ' + p + ': No se puede open: Permiso denegado\n'; else got.push(this.abs(p)); });
  if (!list.length) return er('tar: Cobardemente rehúso crear un archivo vacío\n');
  const w = this.openW(arch, false); if (w.err) return er('tar: ' + arch + ': No se puede open: ' + w.err + '\n');
  w.node.data = 'TAR' + (o.z ? '.GZ' : '') + '\n' + got.join('\n') + '\n';
  const lead = list.some(p => p.startsWith('/')) ? 'tar: Eliminando la «/» inicial de los nombres\n' : '';
  return { o: o.v ? got.map(p => p.replace(/^\//, '')).join('\n') + '\n' : '', e: lead + e, c: e ? 2 : 0 };
};

S.q = {
  exists(sh, p, t) { const a = sh.abs(p); const r = sh._as(0, () => sh.resolve(a, false)); return !r.err && (!t || r.node.t === t); },
  mode(sh, p) { const a = sh.abs(p); const r = sh._as(0, () => sh.resolve(a)); return r.err ? null : (r.node.mode & 0o7777).toString(8).padStart(3, '0'); },
  node(sh, p, follow) { const a = sh.abs(p); const r = sh._as(0, () => sh.resolve(a, follow !== false)); return r.err ? null : r.node; },
  data(sh, p) { const n = S.q.node(sh, p); return n && n.t === 'f' ? n.data : null; }
};
G.LinuxShell = Shell; Shell.tick = tick; Shell.modeStr = modeStr; Shell.globRe = globRe;
})(typeof window !== 'undefined' ? window : globalThis);
