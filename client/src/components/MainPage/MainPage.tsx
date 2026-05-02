import { useEffect, useState, type ChangeEvent, type Dispatch, type KeyboardEvent, type SetStateAction } from 'react';
import styles from "./MainPage.module.css";
import axios from 'axios';
import type { IProduct } from '../../interfaces/IProduct';
import type { IApiResponse } from '../../interfaces/IApiResponce';
import type { IReceiptItem } from '../../interfaces/IReceiptItem';
import type { IReceipt } from '../../interfaces/IReceipt';
import type { IShift } from '../../interfaces/IShift';

interface IProps {
  receipt: IReceipt | null;
  setReceipt: Dispatch<SetStateAction<IReceipt | null>>;
  shift: IShift | null;
  setShift: Dispatch<SetStateAction<IShift | null>>
  setOpenReceipt: Dispatch<SetStateAction<IReceipt | null>>
}

function MainPage(props: IProps) {
  const [barcode, setBarcode] = useState('');
  const [barcodeStatus, setBarcodeStatus] = useState<null | number>(null);

  const [updatesInProgress, setUpdatesInProgress] = useState<number[]>([])

  const checkProduct = async () => {
    try {
      const cleanBarcode = barcode.replace(/\s/g, '');
        
      const response = await axios.get<IApiResponse<IProduct>>(`http://localhost:7000/products/get/${cleanBarcode}`);

      const apiData = response.data;

      if (apiData.status === 'success' && apiData.data) {
        if (apiData.data.quantity <= 0) {
          setBarcodeStatus(300);
        } else {
          setBarcodeStatus(200);
        }
      } else {
        setBarcodeStatus(404);
      }
    } catch (error) {
      setBarcodeStatus(404);
      alert("Помилка серверу!");
    }
  }

  const createReceiptItem = async () => {
    if (!props.shift) {
      alert("Зміна не розпочата!");
      return;
    }
    
    if (props.receipt) {
      try {
        const cleanBarcode = barcode.replace(/\s/g, '');

        const response = await axios.post<IApiResponse<IReceiptItem>>(
          `http://localhost:7000/receipts/create-item/barcode/${props.receipt.id}`, 
          {barcode: cleanBarcode}
        );

        const apiData = response.data;

        if (apiData.status === 'success' && apiData.data) {
          const newItem = apiData.data;

          props.setReceipt((prevReceipt) => {
            if (!prevReceipt) return null;

            return {
              ...prevReceipt,
              items: [...prevReceipt.items, newItem],
              totalCost: Number(prevReceipt.totalCost) + (Number(newItem.priceAtSale) * newItem.quantity)
            };
          });

          setBarcode('');
        } else {
          alert("Чек або товар не знайдено!");
        }
      } catch (error) {
        alert("Помилка серверу!");
      }
    } else {
      alert("Не розпочато створення чеку!");
    }
  }

  const updateReceiptItem = async (receiptItemId: number, quantity: number) => {
    if (!props.shift) {
      alert("Зміна не розпочата!");
      return;
    }

    if (props.receipt) {
      try {
        const response = await axios.patch<IApiResponse<IReceiptItem>>(
          `http://localhost:7000/receipts/update-item/${receiptItemId}`, {quantity: quantity}
        );

        const apiData = response.data;

        if (apiData.status === 'success' && apiData.data) {
          const updatedItem = apiData.data;

          props.setReceipt((prevReceipt) => {
            if (!prevReceipt) return null;

            const updatedItems = prevReceipt.items.map(item => 
              item.id === receiptItemId ? updatedItem : item
            );

            const newTotalCost = updatedItems.reduce((acc, item) => {
              return acc + (Number(item.priceAtSale) * item.quantity);
            }, 0);

            return {
              ...prevReceipt,
              items: updatedItems,
              totalCost: newTotalCost
            };
          });
        } else {
          alert("Позицію в чеку не знайдено!");
        }
      } catch (error) {
        alert("Помилка серверу!");
      }
    } else {
      alert("Не розпочато створення чеку!");
    }
  }

  const removeReceiptItem = async (receiptItemId: number) => {
    if (!props.shift) {
      alert("Зміна не розпочата!");
      return;
    }

    if (props.receipt) {
      try {
        const response = await axios.delete<IApiResponse<IReceiptItem>>(
          `http://localhost:7000/receipts/remove-item/${receiptItemId}`
        );

        const apiData = response.data;

        if (apiData.status === 'success' && apiData.data) {
          const removedItem = apiData.data;

          props.setReceipt((prevReceipt) => {
            if (!prevReceipt) return null;

            const updatedItems = prevReceipt.items.filter(item => item.id !== receiptItemId);

            const newTotalCost = Number(prevReceipt.totalCost) - (Number(removedItem.priceAtSale) * removedItem.quantity);

            return {
              ...prevReceipt,
              items: updatedItems,
              totalCost: newTotalCost < 0 ? 0 : newTotalCost
            };
          });
        } else {
          alert("Позицію в чеку не знайдено!");
        }
      } catch (error) {
        alert("Помилка серверу!");
      }
    } else {
      alert("Не розпочато створення чеку!");
    }
  }

  const createReceipt = async () => {
    if (props.shift){
      try {
        const response = await axios.post<IApiResponse<IReceipt>>(`http://localhost:7000/receipts/create`, {
          shiftId: props.shift.id
        });

        const apiData = response.data;

        if (apiData.status === 'success' && apiData.data) {
          props.setReceipt(apiData.data);
        } else {
          alert("Щось пішло не так!");
        }
      } catch (error) {
        alert("Помилка серверу!");
      }      
    } else {
      alert("Зміна не розпочата!");
    }
  }

  const formReceipt = async () => {
    if (!props.shift) {
      alert("Зміна не розпочата!");
      return;
    }

    if (props.receipt) {
      try {
        const response = await axios.patch<IApiResponse<IReceipt>>(`http://localhost:7000/receipts/form/${props.receipt.id}`);

        const apiData = response.data;

        if (apiData.status === 'success' && apiData.data) {
          props.setReceipt(null);
          props.setOpenReceipt(apiData.data);
        } else {
          alert("Щось пішло не так!");
        }
      } catch (error) {
        alert("Помилка серверу!");
      }      
    } else {
      alert("Не розпочато створення чеку!");
    }
  }

  const closeShift = async () => {
    if (!props.shift) {
      alert("Зміна не розпочата!");
      return;
    }

    try {
      const response = await axios.patch<IApiResponse<IShift>>(`http://localhost:7000/shifts/close/${props.shift.id}`);
        
      const apiData = response.data;

      if (apiData.status === 'success' && apiData.data) {
        props.setReceipt(null);
        props.setShift(null);
      } else {
        alert("Щось пішло не так!");
      }
    } catch (error) {
      alert("Помилка серверу!");
    }
  }

  useEffect(() => {
    if (barcode.length === 19){
      checkProduct();
    } else {
      barcodeStatus != null && setBarcodeStatus(null);
    }
  }, [barcode])

  const handleBarcodeInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const limitedValue = rawValue.substring(0, 16);
    const formattedValue = limitedValue.replace(/(\d{4})(?=\d)/g, '$1 ');

    setBarcode(formattedValue);
  };

  const handleCreateReceiptButtonClick = () => {
    createReceipt();
  }

  const handleFormReceiptButtonClick = () => {
    formReceipt();
  }

  const handleCreateReceiptItemButtonClick = () => {
    createReceiptItem();
  }

  const handleRemoveReceiptItemButtonClick = (itemId: number) => {
    removeReceiptItem(itemId);
  }

  const handleChangeItemQuantityButtonClick = async (itemId: number, quantityDelta: number) => {
    if (props.receipt) {
      const item = props.receipt.items.find((element) => element.id === itemId);

      if (!item) {
        return;
      }

      if (!((item.quantity + quantityDelta) >= 1 && (item.quantity + quantityDelta) <= item.product.quantity)) {
        return;
      }
      
      setUpdatesInProgress([...updatesInProgress, item.id]);
      await updateReceiptItem(item.id, item.quantity + quantityDelta);
      setUpdatesInProgress(updatesInProgress.filter((id) => id != item.id));
    } else {
      alert("Не розпочато створення чеку!");
    }
  }

  const handleItemQuantityInputChange = (e: ChangeEvent<HTMLInputElement>, itemId: number) => {
    if (props.receipt) {
      const item = props.receipt.items.find((element) => element.id === itemId);

      if (!item) {
        return;
      }

      const rawValue = e.target.value;

      const cleanedValue = rawValue.replace(/^0+/, '');
      let newValue = cleanedValue === "" ? 0 : Number(cleanedValue);

      if (newValue > item.product.quantity) {
        newValue = item.product.quantity;
      }

      props.setReceipt((prev) => {
        if (!prev) {
          return null;
        }
                            
        return {
          ...prev,
          items: prev.items.map((element) =>
            element.id === item.id ? {...element, quantity: newValue} : element
          ),
        };
      });
    } else {
      alert("Не розпочато створення чеку!");
    }
  }

  const handleItemQuantityInputKeyDown = (e: KeyboardEvent<HTMLInputElement>, itemId: number) => {
    if (props.receipt) {
      const item = props.receipt.items.find((element) => element.id === itemId);

      if (!item) {
        return;
      }

      if (e.key === 'Enter') {
        let val = Number(e.currentTarget.value);
        if (val == 0) {
          val = 1;
        }

        if (val > 0) {
          updateReceiptItem(item.id, val);
          e.currentTarget.blur();
        }
      }
    } else {
      alert("Не розпочато створення чеку!");
    }
  }

  const itemAlreadyExistsInReceipt = () => {
    if (props.receipt) {
      const cleanBarcode = barcode.replace(/\s/g, '');

      return props.receipt.items.some(item => item.product.barcode === cleanBarcode);
    }
    return false;
  }

  return (
    <div className={styles['main-page']}>
      <div className={styles['profile-container']}>
        <div className={styles['header']}>
          <img className={styles['logo']} src="/logo.png" alt="logo"/>
        </div>
        <div className={styles['profile-info']}>
          <h2>{props.shift?.seller.firstName} {props.shift?.seller.lastName}</h2>
          <p>{`Зміна розпочата: ${new Date(props.shift?.startTime || "").toLocaleTimeString()}`}</p>
          <p>{`Зміна закінчена: ${props.shift?.endTime ? new Date(props.shift.endTime).toLocaleTimeString() : "ще не закінчена"}`}</p>
        </div>
        {/* <button className={styles['button']} onClick={() => props.setShift(null)}>Закінчити зміну 😭</button> */}
        <button className={styles['button']} onClick={closeShift}>Закінчити зміну 😭</button>
      </div>
      <div className={styles['products-container']}>
        {props.receipt ? 
        <><div className={styles['products-list']}>
          {props.receipt &&
            <><h2>Додані товари</h2>
            <div className={styles['table']}>
              <div className={styles['table-header']}>
                <span className={styles['barcode']}>Штрихкод</span>
                <span className={styles['name']}>Назва</span>
                <span className={styles['quantity']}>Кількість</span>
                <span className={styles['price']}>Ціна</span>
                <span className={styles['sum-price']}>Загальна ціна</span>
              </div>
              {props.receipt && props.receipt.items.length > 0 && props.receipt.items.map(item => 
                <div key={item.id} className={styles['product']}>
                  <span className={styles['barcode']}>{item.product.barcode.replace(/(\d{4})(?=\d)/g, '$1 ')}</span>
                  <span className={styles['name']}>{item.product.name}</span>
                  <div className={styles['quantity']}>
                    <div className={styles['top']}>
                      <button 
                        disabled={item.quantity <= 1 || updatesInProgress.includes(item.id)}
                        onClick={async () => handleChangeItemQuantityButtonClick(item.id, -1)}
                      >-</button>
                      <input 
                        type="number"
                        value={item.quantity === 0 ? "" : item.quantity}
                        onChange={(e) => handleItemQuantityInputChange(e, item.id)}
                        onKeyDown={(e) => handleItemQuantityInputKeyDown(e, item.id)}
                      />
                      <button
                        disabled={item.quantity >= item.product.quantity || updatesInProgress.includes(item.id)}
                        onClick={async () => handleChangeItemQuantityButtonClick(item.id, 1)}
                      >+</button>
                    </div>
                    <div className={styles['bottom']}>{`1 - ${item.product.quantity}`} шт</div>
                  </div>
                  <span className={styles['price']}>{Number(item.product.price).toFixed(2)} грн</span>
                  <span className={styles['sum-price']}>{(Number(item.product.price) * item.quantity).toFixed(2)} грн</span>
                  <button className={styles['delete']} onClick={() => handleRemoveReceiptItemButtonClick(item.id)}>Видалити</button>
                </div>
              )}
            </div>
            {props.receipt && props.receipt.items.length <= 0 && <div className={styles['no-products']}>Товари ще не додані</div>}
            </>
          }
        </div>
        <div className={styles['scan-bar']}>
          <h2>Сканування штрихкоду</h2>
          <div className={styles['input-container']}>
            <div>
              <input 
                type="text"
                placeholder='0000 0000 0000 0000'
                value={barcode}
                onChange={handleBarcodeInputChange}
                inputMode="numeric" 
              />
              {!itemAlreadyExistsInReceipt() && barcodeStatus === 200 && <span className={styles['success']}>Товар знайдено</span>}
              {barcode.length === 19 && itemAlreadyExistsInReceipt() && <span className={styles['error']}>Товар вже додано</span>}
              {!itemAlreadyExistsInReceipt() && barcodeStatus === 300 && <span className={styles['error']}>Товар знайдено, але він відсутній на складі</span>}
              {!itemAlreadyExistsInReceipt() && barcodeStatus === 404 && <span className={styles['error']}>Товар не знайдено</span>}
            </div>
            <button disabled={!barcodeStatus || barcodeStatus !== 200 || itemAlreadyExistsInReceipt()} onClick={handleCreateReceiptItemButtonClick}>Додати товар</button>
          </div>
        </div>
        <div className={styles['result-bar']}>
          <span className={styles['static']}>Загальна сума:</span>
          <span className={styles['sum']}>{props.receipt?.totalCost ? `${Number(props.receipt.totalCost).toFixed(2)} грн` : "0 грн"}</span>
          <button disabled={!props.receipt || props.receipt.items.length === 0} onClick={handleFormReceiptButtonClick}>Сформувати чек</button>
        </div></>
        : <div className={styles['no-receipt']}>
          <button onClick={handleCreateReceiptButtonClick}>Почати формування нового чеку</button>
        </div>
      }
      </div>
    </div>
  )
}

export default MainPage;