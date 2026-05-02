// import type { Dispatch, SetStateAction } from "react";
// import type { IReceipt } from "../../interfaces/IReceipt";
// import styles from "./ReceiptWindow.module.css"

// interface IProps {
//   openReceipt: IReceipt | null;
//   setOpenReceipt: Dispatch<SetStateAction<IReceipt | null>>
// }

// function ReceiptWindow(props: IProps) {

//   return (
//     <div className={styles['modal']}>
//       <div className={styles['receipt-window']}>
//         <h4>Чек #{props.openReceipt?.id}</h4>
//         <p>Дата: {new Date(props.openReceipt?.createdAt || "").toLocaleString()}</p>
//         <p>=====================</p>
//       </div>
//     </div>
//   )
// }

// export default ReceiptWindow;

import type { Dispatch, SetStateAction } from "react";
import type { IReceipt } from "../../interfaces/IReceipt";
import styles from "./ReceiptWindow.module.css";

interface IProps {
  openReceipt: IReceipt | null;
  setOpenReceipt: Dispatch<SetStateAction<IReceipt | null>>;
}

function ReceiptWindow({ openReceipt, setOpenReceipt }: IProps) {
  if (!openReceipt) return null;

  return (
    <div className={styles['modal']} onClick={() => setOpenReceipt(null)}>
      <div className={styles['receipt-paper']} onClick={(e) => e.stopPropagation()}>
        <div className={styles['header']}>
          <h3>ООО "Сонечко"</h3>
        </div>
        <div className={styles['divider']}>--------------------------------</div>
        <div className={styles['info']}>
          <p>Чек №: {openReceipt.id}</p>
          <p>Дата: {new Date(openReceipt.createdAt).toLocaleString()}</p>
        </div>
        <div className={styles['divider']}>--------------------------------</div>
        <div className={styles['items']}>
          {openReceipt.items.map((item) => (
            <div key={item.id} className={styles['item']}>
              <div className={styles['item-name']}>{item.product.name}</div>
              <div className={styles['item-details']}>
                <span>{item.quantity} шт x {Number(item.priceAtSale).toFixed(2)}</span>
                <span>{(item.quantity * Number(item.priceAtSale)).toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className={styles['divider']}>--------------------------------</div>
        <div className={styles['total']}>
          <span>ПІДСУМОК</span>
          <span>{Number(openReceipt.totalCost).toFixed(2)} ГРН</span>
        </div>
        <div className={styles['divider']}>--------------------------------</div>
        <div className={styles['footer']}>
          <p>ДЯКУЄМО ЗА ПОКУПКУ!</p>
        </div>
      </div>
    </div>
  );
}

export default ReceiptWindow;