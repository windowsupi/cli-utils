export function parseArgs(args) {
  const parsed = {
    _: [],
    flags: {},
    options: {}
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const nextArg = args[i + 1];

      if (nextArg && !nextArg.startsWith('-')) {
        parsed.options[key] = nextArg;
        i++;
      } else {
        parsed.flags[key] = true;
      }
    } else if (arg.startsWith('-')) {
      const flags = arg.slice(1).split('');
      flags.forEach(flag => {
        parsed.flags[flag] = true;
      });
    } else {
      parsed._.push(arg);
    }
  }

  return parsed;
}

export function formatTable(data, headers) {
  const columns = headers.map(h => ({
    header: h,
    width: Math.max(h.length, ...data.map(row => String(row[h] || '').length))
  }));

  const separator = columns.map(c => '-'.repeat(c.width + 2)).join('+');
  const headerRow = columns.map(c => ` ${c.header.padEnd(c.width)} `).join('|');

  const rows = data.map(row =>
    columns.map(c => ` ${String(row[c.header] || '').padEnd(c.width)} `).join('|')
  );

  return [separator, headerRow, separator, ...rows, separator].join('\n');
}

export function colorize(text, color) {
  const colors = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m'
  };

  return `${colors[color] || ''}${text}${colors.reset}`;
}

export function spinner(text) {
  const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
  let i = 0;
  let interval;

  return {
    start() {
      interval = setInterval(() => {
        process.stdout.write(`\r${frames[i]} ${text}`);
        i = (i + 1) % frames.length;
      }, 80);
    },
    stop(message) {
      clearInterval(interval);
      process.stdout.write(`\r${message}\n`);
    }
  };
}

export function prompt(question) {
  return new Promise(resolve => {
    process.stdout.write(question + ' ');
    process.stdin.once('data', data => {
      resolve(data.toString().trim());
    });
  });
}

export function confirm(question) {
  return new Promise(resolve => {
    process.stdout.write(question + ' (y/n) ');
    process.stdin.once('data', data => {
      const answer = data.toString().trim().toLowerCase();
      resolve(answer === 'y' || answer === 'yes');
    });
  });
}
