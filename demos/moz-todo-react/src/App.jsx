import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

function App(props) {
  console.log(props);
  return (
    <>
      <header>
        <h1>Hello, {props.subject} Developer!</h1>
        
      </header>
      <main> 
        <button type="button" className="primary">Click me</button>
      </main>
    </>
  );
}

export default App
