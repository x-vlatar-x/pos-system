import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import styles from "./AuthPage.module.css"
import axios from 'axios';
import type { IApiResponse } from '../../interfaces/IApiResponce';
import type { IShift } from '../../interfaces/IShift';
import type { IShiftHistory } from '../../interfaces/IShiftHistory';

interface IProps {
  setShift: Dispatch<SetStateAction<IShift | null>>
}

function AuthPage(props: IProps) {
  const [sellerCode, setSellerCode] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const [shiftHistory, setShiftHistory] = useState<IShiftHistory[]>([]);

  useEffect(() => {
    const fetchShiftHistory = async () => {
      try {
        const response = await axios.get<IApiResponse<IShiftHistory[]>>('http://localhost:7000/shifts/history');
        if (response.data.status === 'success' && response.data.data) {
          setShiftHistory(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching shift history:', error);
      }
    };

    fetchShiftHistory();
  }, []);

  const openShift = async () => {
    try {
      const cleanSellerCode = sellerCode.replace(/\s/g, '');
        
      const response = await axios.post<IApiResponse<IShiftHistory>>(`http://localhost:7000/shifts/open`, {
        sellerCode: cleanSellerCode,
        password: password
      });

      const apiData = response.data;

      if (apiData.status === 'success' && apiData.data) {
        props.setShift(apiData.data);
      } else {
        alert("Помилка авторизації. Перевірте правильність введених даних.");
      }
    } catch (error) {
      alert("Помилка серверу!");
    }
  }

  const handleOpenShiftButtonClick = () => {
    if (!sellerCode || !password || sellerCode.replace(/\s/g, '').length !== 8) {
      alert("Будь ласка, заповніть всі поля.");
      return;
    } else {
      openShift();
    }
  }

  const handleSellerCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '');
    const limitedValue = rawValue.substring(0, 8);
    const formattedValue = limitedValue.replace(/(\d{4})(?=\d)/g, '$1 ');

    setSellerCode(formattedValue);
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  }

  return (
    <div className={styles['auth-page']}>
      <div className={styles['header']}>
        <img className={styles['logo']} src="/logo.png" alt="logo"/>
      </div>
      <div className={styles['auth-container']}>
        <h3>🎉 Почати робочу зміну 💪😍</h3>
        <div>
          <input className={styles['input']} type="text" placeholder='Номер касира' value={sellerCode} onChange={handleSellerCodeChange}/>
          <input className={styles['input']} type="text" placeholder='Пароль' value={password} onChange={handlePasswordChange}/>
          <button className={styles['button']} 
            disabled={!sellerCode || !password || sellerCode.replace(/\s/g, '').length !== 8}
            onClick={handleOpenShiftButtonClick}
          >Працювати 🥳</button>
        </div>
      </div>
      <div className={styles['line']}/>
      <div className={styles['history-container']}>
        <h3>📃 Історія минулих змін 📈🤑</h3>
        <div className={styles['history-list']}>
          {shiftHistory && shiftHistory.length > 0 && shiftHistory.map(shift => (
            <div key={shift.id} className={styles['history-item']}>
              <div className={styles['history-item-header']}>
                <div>
                  <p className={styles['shift-id']}>{`Зміна №${shift.id}`}</p>
                  <p className={styles['seller-name']}>{`${shift.seller.firstName} ${shift.seller.lastName}`}</p>
                </div>
                <div>
                  <p className={styles['shift-date']}>{`${new Date(shift.startTime).toLocaleDateString()}`}</p>
                  <p className={styles['shift-date']}>{`${new Date(shift.startTime).toLocaleTimeString()} - ${shift.endTime ? new Date(shift.endTime).toLocaleTimeString() : "ще не закінчена"}`}</p>
                </div>
              </div>
              <div className={styles['receipts-info']}>
                <p>{`Кількість чеків: ${shift.receipts.length}`}</p>
                <p>{`Загальна сума: ${shift.receipts.reduce((sum, receipt) => sum + Number(receipt.totalCost), 0).toFixed(2)} грн`}</p>
              </div>
            </div>
          ))}
          {!shiftHistory || shiftHistory.length === 0 && <p className={styles['not-found']}>Ще не було розпочато жодної зміни 😰</p>}
        </div>
      </div>
    </div>
  )
}

export default AuthPage;