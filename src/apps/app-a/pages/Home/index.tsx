import { PageContainer } from '@ant-design/pro-components';
import Guide from '../../components/Guide';
import styles from './index.less';

const HomePage: React.FC = () => {
  return (
    <PageContainer ghost>
      <div className={styles.container}>
        <Guide name="App A - Multi-App Demo" />
      </div>
    </PageContainer>
  );
};

export default HomePage;
