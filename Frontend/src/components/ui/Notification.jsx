import { useEffect, useState } from "react";
import styles from "./Notification.module.css"
import {FiInfo, FiX  } from "react-icons/fi";
import { IoCheckmarkCircleOutline } from "react-icons/io5";



export default function Notification({ message, type }) {
    
    const [visible, setVisible] = useState(false);

    useEffect(() => {

        if (message) {
            setVisible(false);

            setTimeout(() => {
                setVisible(true)
            }, 10)

        } else {
            setVisible(false);
        }

    }, [message])

    return (


        <div className={`${styles.notification} ${visible ? styles.show : ""}`}>

            <div className = {`${styles.iconBox} ${type === "SUCCESS" ? styles.success
                 : styles.error}`}>

                    {type === "SUCCESS" ? (
                         <IoCheckmarkCircleOutline className={`${styles.icon} ${styles.success}`} />
                    ) : (
                         <FiInfo className={`${styles.icon} ${styles.error}`} />
                    )}


            </div>

            <div className={styles.notificationDetails}>
               
                <span className={styles.message}>{message}</span>
            </div>


            <FiX className = {styles.clear} onClick={() => setVisible(false)}/>

        </div>

    );
}