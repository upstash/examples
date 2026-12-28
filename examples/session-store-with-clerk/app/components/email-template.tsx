import type { Item } from "@/lib/items";
import type { MailType } from "@/lib/mails";

const texts: Record<MailType, string> = {
  "item-interest": "You viewed these items, you may be interested in them:",
  shipment: "Your order has been shipped and will arrive soon:",
  "items-to-rate": "We would love to hear what you think of the items you bought. Please rate them:",
  "forgot-items-in-cart": "You signed out with some items in your cart. Do not miss out on them:",
};

type Props = { firstName: string | null; mailType: MailType; items: Item[] };

export function EmailTemplate({ firstName, mailType, items }: Props) {
  return (
    <div>
      <h2>Hey{firstName && ` ${firstName}`}!</h2>
      <p>{texts[mailType]}</p>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`${process.env.APP_URL}/products/${item.id}`}>{item.title}</a> (${item.price.toFixed(2)})
          </li>
        ))}
      </ul>
    </div>
  );
}
