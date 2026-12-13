export default function LastUpdated({date}: {date: string}) {
  return <p>最后更新：<time itemProp="dateModified" dateTime={date}>{date}</time></p>;
}
