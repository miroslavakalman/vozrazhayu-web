import { useMemo, useState } from 'preact/hooks';

type Arg = { title: string; plain_text: string; letter_text: string; basis: string };
type Role = { role: string };
interface Props {
  title: string; number: string; stageLabel: string; addressee: string;
  roles: Role[]; arguments: Arg[]; sentHref: string;
}

/** The letter is assembled in the browser and never sent anywhere. */
export default function Constructor(props: Props) {
  const [role, setRole] = useState(0);
  const [picked, setPicked] = useState<boolean[]>(() => props.arguments.map(() => false));
  const [custom, setCustom] = useState('');
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);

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
  const copy = async () => {
    try { await navigator.clipboard.writeText(letter); } catch { /* clipboard may be blocked: the text stays selectable */ }
    setCopied(true);
  };

  return (
    <div class="builder" style="display:grid;gap:40px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));align-items:start">
      <div>
        <p class="kicker">1 · Кто вы</p>
        <div>{props.roles.map((r, i) => <button class="pill" aria-pressed={role === i} onClick={() => setRole(i)}>{r.role}</button>)}</div>
        <p class="kicker" style="margin-top:32px">2 · Что вас не устраивает</p>
        <div class="stack">
          {props.arguments.map((a, i) => (
            <button class="arg" aria-pressed={picked[i]} onClick={() => toggle(i)}><b>{a.title}</b><span>{a.plain_text}</span></button>
          ))}
        </div>
        <p class="kicker" style="margin-top:32px">3 · Своими словами</p>
        <label class="note" for="custom">Ваш случай, по желанию</label>
        <textarea id="custom" class="field" rows={4} value={custom} onInput={(e) => setCustom((e.target as HTMLTextAreaElement).value)} />
        <label class="note" for="name">Как подписать письмо, по желанию</label>
        <input id="name" class="field" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} />
        <p class="note">Имя остаётся в вашем браузере. Обращение без подписи ведомство вправе не рассматривать.</p>
      </div>
      <div style="position:sticky;top:24px">
        <article class="paper" aria-live="polite">{letter}</article>
        <p class="note">Выбрано аргументов: {count} из {props.arguments.length}</p>
        <button class="btn" style="width:100%" disabled={count === 0} onClick={copy}>Скопировать письмо</button>
        {copied && (
          <div class="card card--accent" style="margin-top:16px">
            <p><b>Письмо скопировано.</b> Чтобы ведомство было обязано ответить, подпишите и отправьте его сами через официальный канал. Мы не видим и не храним текст.</p>
            <p style="margin-top:12px"><a class="btn btn--ghost" href={props.sentHref}>Я отправил(а) →</a></p>
          </div>
        )}
      </div>
    </div>
  );
}
