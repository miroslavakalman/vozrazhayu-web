import { useMemo, useState } from 'preact/hooks';

type Arg = { title: string; plain_text: string; letter_text: string; basis: string };
type Role = { role: string };
interface Props {
  title: string; number: string; stageLabel: string; addressee: string; slug: string;
  roles: Role[]; arguments: Arg[]; sentHref: string;
}

/** The letter is assembled in the browser and never sent anywhere. */
export default function Constructor(props: Props) {
  const [role, setRole] = useState(0);
  const [picked, setPicked] = useState<boolean[]>(() => props.arguments.map(() => false));
  const [custom, setCustom] = useState('');
  const [name, setName] = useState('');
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');

  const letter = useMemo(() => {
    const chosen = props.arguments.filter((_, i) => picked[i]);
    const who = (props.roles[role]?.role ?? 'гражданин').toLowerCase();
    const act = `${props.number}${props.stageLabel ? ` (${props.stageLabel})` : ''}`.trim();
    const parts = [
      props.addressee ? `В ${props.addressee}` : '',
      `Замечания к ${act || props.title}`,
      `Как ${who}, я ознакомился(лась) с актом ${act || props.title} и прошу учесть следующие замечания:`,
      ...chosen.map((a, i) => `${i + 1}. ${a.letter_text}`),
      custom.trim() ? `Дополнительно: ${custom.trim()}` : '',
      'Прошу рассмотреть обращение и направить ответ в порядке и сроки, установленные Федеральным законом от 2 мая 2006 г. № 59-ФЗ «О порядке рассмотрения обращений граждан Российской Федерации».',
      `${new Date().toLocaleDateString('ru-RU')} · Подпись: ${name.trim() || '____________________'}\nАдрес для ответа: ____________________`,
    ];
    return parts.filter(Boolean).join('\n\n');
  }, [role, picked, custom, name]);

  const count = picked.filter(Boolean).length;
  const toggle = (i: number) => setPicked((p) => p.map((v, k) => (k === i ? !v : v)));
  const download = () => {
    const file = new Blob([letter], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${props.slug}-vozrazhenie.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true);
  };
  const copy = async () => {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(letter);
      setCopied(true);
    } catch (reason) {
      setCopied(false);
      setCopyError(reason instanceof Error ? reason.message : 'Не удалось скопировать текст.');
    }
  };

  return (
    <div class="builder">
      <div class="builder-controls">
        <section>
          <h2 class="step-title"><span>1</span> Кто вы</h2>
          <div class="role-list">{props.roles.map((r, i) => <button class="pill" aria-pressed={role === i} onClick={() => setRole(i)}>{r.role}</button>)}</div>
        </section>
        <section>
          <h2 class="step-title"><span>2</span> Что вас не устраивает</h2>
          <div class="stack">
            {props.arguments.map((a, i) => (
              <button class="arg" aria-pressed={picked[i]} onClick={() => toggle(i)}>
                <span class="arg-check" aria-hidden="true">{picked[i] ? '✓' : ''}</span>
                <span class="arg-copy"><b>{a.title}</b><span>{a.plain_text}</span></span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2 class="step-title"><span>3</span> Своими словами</h2>
          <label for="custom">Ваш случай, по желанию</label>
          <textarea id="custom" class="field" rows={4} value={custom} onInput={(e) => setCustom((e.target as HTMLTextAreaElement).value)} />
          <label for="name">Как подписать письмо, по желанию</label>
          <input id="name" class="field" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
          <p class="note privacy-note">Имя и текст остаются в вашем браузере. Мы не видим и не храним письмо.</p>
        </section>
      </div>
      <aside class="preview">
        <p class="recipient">{props.addressee ? `В ${props.addressee}` : 'Предварительный текст обращения'}</p>
        <article class="paper" aria-live="polite">{letter}</article>
        <p class="note count">Аргументов: {count} из {props.arguments.length}</p>
        <button class="btn download" disabled={count === 0} onClick={download}>Скачать готовое письмо</button>
        <button class="btn btn--ghost copy" disabled={count === 0} onClick={copy}>Скопировать текст</button>
        {downloaded && <p class="result" role="status">Файл сохранён. Проверьте текст, подпишите и отправьте письмо самостоятельно.</p>}
        {copied && <p class="result" role="status">Текст скопирован. Подпишите письмо и отправьте его самостоятельно.</p>}
        {copyError && <p class="copy-error" role="alert">Не удалось скопировать текст: {copyError} Вы можете выделить его в поле письма вручную.</p>}
        <p class="privacy-note note">Письмо формируется только в браузере и не отправляется на сервер.</p>
        {(downloaded || copied) && <a class="sent-link" href={props.sentHref}>Я отправил(а) письмо →</a>}
      </aside>
    </div>
  );
}
