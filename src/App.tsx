
import { Route, Routes } from 'react-router-dom'
import { TopPage } from './pages/TopPage'
import { AnswerPage } from './pages/AnswerPage'
import { ResultPage } from './pages/ResultPage'
import { UserProvider } from './components/contexts/UserProvider'
import { Notifications } from '@mantine/notifications'
import { MantineProvider } from '@mantine/core'
import { PracticeResultPage } from './pages/PracticeResultPage'

function App() {

  return (
    <MantineProvider>
      <Notifications
        position="bottom-center"
        zIndex={10000} />

      <UserProvider>
        <Routes>
          <Route path='/' element={<TopPage />} />
          <Route path='/answer' element={<AnswerPage />} />
          <Route path='/practice_result' element={<PracticeResultPage />} />
          <Route path='/result' element={<ResultPage />} />
          <Route path='*' element={<>Not Found</>} />
        </Routes>
      </UserProvider>
    </MantineProvider>
  )
}

export default App
