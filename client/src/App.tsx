import { useEffect, useState } from 'react'
import './App.css'
import MainPage from './components/MainPage/MainPage'
import AuthPage from './components/AuthPage/AuthPage'
import type { IShift } from './interfaces/IShift';
import type { IReceipt } from './interfaces/IReceipt';
import ReceiptWindow from './components/ReceiptWindow/ReceiptWindow';

function App() {
  const [shift, setShift] = useState<IShift | null>(() => {
    const saved = localStorage.getItem('current_shift');
    return saved ? JSON.parse(saved) : null;
  });

  const [receipt, setReceipt] = useState<IReceipt | null>(() => {
    const saved = localStorage.getItem('current_receipt');
    return saved ? JSON.parse(saved) : null;
  });

  const [openReceipt, setOpenReceipt] = useState<IReceipt | null>(null);

  useEffect(() => {
    if (shift) {
      localStorage.setItem('current_shift', JSON.stringify(shift));
    } else {
      localStorage.removeItem('current_shift');
      setReceipt(null); 
    }
  }, [shift]);

  useEffect(() => {
    if (receipt) {
      localStorage.setItem('current_receipt', JSON.stringify(receipt));
    } else {
      localStorage.removeItem('current_receipt');
    }
  }, [receipt]);

  return (
    <>
      {shift ? 
        <MainPage shift={shift} setShift={setShift} receipt={receipt} setReceipt={setReceipt} setOpenReceipt={setOpenReceipt}/> : 
        <AuthPage setShift={setShift}/>
      }
      {openReceipt && <ReceiptWindow openReceipt={openReceipt} setOpenReceipt={setOpenReceipt}/>}
    </>
  )
}

export default App
