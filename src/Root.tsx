import { Composition, Folder, Still } from "remotion";
import { FPS, H, W } from "./kit/theme";
import { planificar } from "./kit/largo";
import { MINI_H, MINI_W } from "./kit/miniatura";
import { Plantilla, PLANTILLA } from "./videos/Plantilla";
import { INTRO_PY_FRAMES, IntroPython } from "./videos/IntroPython";
import { INTRO_PD_FRAMES, IntroPandas } from "./videos/IntroPandas";
import { N01, N01ListasArreglos } from "./videos/N01ListasArreglos";
import { N02, N02IndicesCortes } from "./videos/N02IndicesCortes";
import { N03, N03Vectorizadas } from "./videos/N03Vectorizadas";
import { N04, N04Mascaras } from "./videos/N04Mascaras";
import { N05, N05Resumir } from "./videos/N05Resumir";
import { P01, P01ListasSeries } from "./videos/P01ListasSeries";
import { P02, P02DataFrame } from "./videos/P02DataFrame";
import { P03, P03Seleccionar } from "./videos/P03Seleccionar";
import { P04, P04Resumir } from "./videos/P04Resumir";
import { P05, P05Mascaras } from "./videos/P05Mascaras";
import { DEMO_FRAMES, DemoCine } from "./videos/DemoCine";
import { DemoEstilos } from "./videos/DemoEstilos";
import { I02, I02Tipos } from "./videos/I02Tipos";
import { I03, I03Filtrar } from "./videos/I03Filtrar";
import { I05, I05Combinar } from "./videos/I05Combinar";
import { V01, V01Graficas } from "./videos/V01Graficas";
import { V02, V02Estilo } from "./videos/V02Estilo";
import { V03, V03Seaborn } from "./videos/V03Seaborn";
import { V04, V04Tiempo } from "./videos/V04Tiempo";
import { I04, I04Agrupar } from "./videos/I04Agrupar";
import { I01, I01Limpiar } from "./videos/I01Limpiar";
import { MiniN01, MiniN02, MiniN03, MiniN04A, MiniN04B, MiniN05, MiniN05V1, MiniN05V2, MiniN05V3, MiniP01, MiniP02, MiniP03, MiniP04, MiniP04A, MiniP04B, MiniP04C, MiniP05A, MiniP05B, MiniP05C, MiniI01A, MiniI01B, MiniI01C, MiniI02A, MiniI02B, MiniI02C, MiniI02D, MiniI03, MiniI03B, MiniI04, MiniPI01, MiniPI02, MiniPI03, MiniPI04, MiniPI05, MiniV01, MiniV02, MiniV03, MiniV04, MiniPlantilla } from "./miniaturas/Miniaturas";

// Cada video largo: <Composition id="NN-Nombre"> con la duración que sale de su guion.
// Cada miniatura: <Still id="Mini-NN-Nombre"> de 1280×720.
// Una carpeta (<Folder>) por serie, con el mismo nombre que su carpeta en Notebook/.

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Videos">
      <Composition id="Demo-Cine" component={DemoCine} durationInFrames={DEMO_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Demo-Estilo2" component={DemoEstilos} durationInFrames={480} fps={FPS} width={W} height={H} />
      <Composition id="Intro-Python" component={IntroPython} durationInFrames={INTRO_PY_FRAMES} fps={FPS} width={W} height={H} />
      <Composition id="Intro-Pandas" component={IntroPandas} durationInFrames={INTRO_PD_FRAMES} fps={FPS} width={W} height={H} />
      <Composition
        id="00-Plantilla"
        component={Plantilla}
        durationInFrames={planificar(PLANTILLA).total}
        fps={FPS}
        width={W}
        height={H}
      />
    </Folder>
    <Folder name="Numpy-1D">
      <Composition
        id="N01-ListasArreglos"
        component={N01ListasArreglos}
        durationInFrames={planificar(N01).total}
        fps={FPS}
        width={W}
        height={H}
      />
      <Still id="Mini-N01-ListasArreglos" component={MiniN01} width={MINI_W} height={MINI_H} />
      <Composition
        id="N02-IndicesCortes"
        component={N02IndicesCortes}
        durationInFrames={planificar(N02).total}
        fps={FPS}
        width={W}
        height={H}
      />
      <Still id="Mini-N02-IndicesCortes" component={MiniN02} width={MINI_W} height={MINI_H} />
      <Composition
        id="N03-Vectorizadas"
        component={N03Vectorizadas}
        durationInFrames={planificar(N03).total}
        fps={FPS}
        width={W}
        height={H}
      />
      <Still id="Mini-N03-Vectorizadas" component={MiniN03} width={MINI_W} height={MINI_H} />
      <Composition
        id="N04-Mascaras"
        component={N04Mascaras}
        durationInFrames={planificar(N04).total}
        fps={FPS}
        width={W}
        height={H}
      />
      <Still id="Mini-N04-Mascaras" component={MiniN04A} width={MINI_W} height={MINI_H} />
      <Still id="Mini-N04-Mascaras-B" component={MiniN04B} width={MINI_W} height={MINI_H} />
      <Composition
        id="N05-Resumir"
        component={N05Resumir}
        durationInFrames={planificar(N05).total}
        fps={FPS}
        width={W}
        height={H}
      />
      <Still id="Mini-N05-Resumir" component={MiniN05} width={MINI_W} height={MINI_H} />
      <Still id="Mini-N05-Resumir-V1" component={MiniN05V1} width={MINI_W} height={MINI_H} />
      <Still id="Mini-N05-Resumir-V2" component={MiniN05V2} width={MINI_W} height={MINI_H} />
      <Still id="Mini-N05-Resumir-V3" component={MiniN05V3} width={MINI_W} height={MINI_H} />
    </Folder>
    <Folder name="Pandas-Basico">
      <Composition
        id="P01-ListasSeries"
        component={P01ListasSeries}
        durationInFrames={planificar(P01).total}
        fps={FPS}
        width={W}
        height={H}
      />
      <Still id="Mini-P01-ListasSeries" component={MiniP01} width={MINI_W} height={MINI_H} />
      <Composition id="P02-DataFrame" component={P02DataFrame} durationInFrames={planificar(P02).total} fps={FPS} width={W} height={H} />
      <Still id="Mini-P02-DataFrame" component={MiniP02} width={MINI_W} height={MINI_H} />
      <Composition id="P03-Seleccionar" component={P03Seleccionar} durationInFrames={planificar(P03).total} fps={FPS} width={W} height={H} />
      <Still id="Mini-P03-Seleccionar" component={MiniP03} width={MINI_W} height={MINI_H} />
      <Composition id="P04-Resumir" component={P04Resumir} durationInFrames={planificar(P04).total} fps={FPS} width={W} height={H} />
      <Still id="Mini-P04-Resumir" component={MiniP04} width={MINI_W} height={MINI_H} />
      <Still id="Mini-P04-A" component={MiniP04A} width={MINI_W} height={MINI_H} />
      <Still id="Mini-P04-B" component={MiniP04B} width={MINI_W} height={MINI_H} />
      <Still id="Mini-P04-C" component={MiniP04C} width={MINI_W} height={MINI_H} />
      <Composition id="P05-Mascaras" component={P05Mascaras} durationInFrames={planificar(P05).total} fps={FPS} width={W} height={H} />
      <Still id="Mini-P05-A" component={MiniP05A} width={MINI_W} height={MINI_H} />
      <Still id="Mini-P05-B" component={MiniP05B} width={MINI_W} height={MINI_H} />
      <Still id="Mini-P05-C" component={MiniP05C} width={MINI_W} height={MINI_H} />
    </Folder>
    <Folder name="Pandas-Intermedio">
      <Composition id="I01-Limpiar" component={I01Limpiar} durationInFrames={planificar(I01).total} fps={FPS} width={W} height={H} />
      <Composition id="I02-Tipos" component={I02Tipos} durationInFrames={planificar(I02).total} fps={FPS} width={W} height={H} />
      <Composition id="I03-Filtrar" component={I03Filtrar} durationInFrames={planificar(I03).total} fps={FPS} width={W} height={H} />
      <Composition id="I04-Agrupar" component={I04Agrupar} durationInFrames={planificar(I04).total} fps={FPS} width={W} height={H} />
      <Composition id="I05-Combinar" component={I05Combinar} durationInFrames={planificar(I05).total} fps={FPS} width={W} height={H} />
      <Composition id="V01-Graficas" component={V01Graficas} durationInFrames={planificar(V01).total} fps={FPS} width={W} height={H} />
      <Composition id="V02-Estilo" component={V02Estilo} durationInFrames={planificar(V02).total} fps={FPS} width={W} height={H} />
      <Composition id="V03-Seaborn" component={V03Seaborn} durationInFrames={planificar(V03).total} fps={FPS} width={W} height={H} />
      <Composition id="V04-Tiempo" component={V04Tiempo} durationInFrames={planificar(V04).total} fps={FPS} width={W} height={H} />
      <Still id="Mini-I01-A" component={MiniI01A} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I01-B" component={MiniI01B} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I01-C" component={MiniI01C} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I02-A" component={MiniI02A} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I02-B" component={MiniI02B} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I02-C" component={MiniI02C} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I02-D" component={MiniI02D} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I03" component={MiniI03} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I03-B" component={MiniI03B} width={MINI_W} height={MINI_H} />
      <Still id="Mini-I04" component={MiniI04} width={MINI_W} height={MINI_H} />
      <Still id="Mini-PI-01" component={MiniPI01} width={MINI_W} height={MINI_H} />
      <Still id="Mini-PI-02" component={MiniPI02} width={MINI_W} height={MINI_H} />
      <Still id="Mini-PI-03" component={MiniPI03} width={MINI_W} height={MINI_H} />
      <Still id="Mini-PI-04" component={MiniPI04} width={MINI_W} height={MINI_H} />
      <Still id="Mini-PI-05" component={MiniPI05} width={MINI_W} height={MINI_H} />
      <Still id="Mini-V01" component={MiniV01} width={MINI_W} height={MINI_H} />
      <Still id="Mini-V02" component={MiniV02} width={MINI_W} height={MINI_H} />
      <Still id="Mini-V03" component={MiniV03} width={MINI_W} height={MINI_H} />
      <Still id="Mini-V04" component={MiniV04} width={MINI_W} height={MINI_H} />
    </Folder>
    <Folder name="Miniaturas">
      <Still id="Mini-00-Plantilla" component={MiniPlantilla} width={MINI_W} height={MINI_H} />
    </Folder>
  </>
);
