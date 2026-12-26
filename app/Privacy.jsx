export function Privacy({ en }) {
  return (
    <>
      {en ? (
        <>
          <p>
            No sign-up, ads or tracking. Pick a nickname and share the link only with friends.
            Anyone who joins can see your name and avatar.
          </p>
          <p>
            Your browser remembers your choices and your seat so you can come back. Clearing site
            data can make you lose your seat.
          </p>
          <p>
            We delete the game 5 minutes after everyone leaves. A restart also clears it. We briefly
            use your IP address to prevent spam. Our hosting provider may keep connection records.
          </p>
        </>
      ) : (
        <>
          <p>
            Грайте без реєстрації, реклами й відстеження. Оберіть псевдонім і надсилайте посилання
            лише друзям. Усі за столом бачать ваше ім’я та іконку.
          </p>
          <p>
            Браузер пам’ятає ваш вибір і місце за столом. Якщо очистити дані сайту, можна втратити
            місце.
          </p>
          <p>
            Через 5 хвилин після виходу всіх гравців ми видаляємо кімнату й партію. Після
            перезапуску гри вони теж зникають.
          </p>
          <p>
            Щоб захистити гру від спаму, ми ненадовго запам’ятовуємо вашу IP-адресу. Сервіс, де
            працює гра, може зберігати записи про підключення.
          </p>
        </>
      )}
    </>
  )
}
