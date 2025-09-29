import {
  AfterViewInit,
  Component,
  Injectable,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI, ResultadoServicioI } from '../../Modelos/login.interface';
import { Fechas } from '../../Control/Fechas';
import { ApiService } from '../../service/api.service';
import { Alertas } from '../../Control/Alerts';
import { catchError, map, timeout } from 'rxjs';
import { auto } from '@popperjs/core';
import { PermisosAcceso } from '../../Control/Permisos';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { EstadoI, FiltroAsignacionesGestoresContratos, FiltroAsignacionesGestoresGestion, FiltroCompuesto, FiltroGestion, GestorI } from '../../Modelos/response.interface';
import Swal from 'sweetalert2';
import { Estados } from 'src/app/Clases/Estados';

@Injectable({
  providedIn: 'root',
})

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css'
})

export class InicioComponent implements OnInit {
  constructor(
    private api: ApiService,
    private P_Acceso: PermisosAcceso,
    private alerta: Alertas,
    public fechas: Fechas,
    private router: Router,
    private cookeService: CookieService,
    private route: ActivatedRoute,
    private Estados: Estados
  ) { }

  //PaginaActual: any;
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Rol: string = this.Usuario.ges_rol;
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'inicio';
  }) as ResultadoMenuI;
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  valor: any[] = [];
  ListaEstadosRecuperados: any[] = [];
  DatosTemporalesBusquedaM: any[] = [];
  ListaContrato: any[] = [];

  ngOnInit(): void {
    let id = this.route.snapshot.paramMap.get('id');
    let val = this.route.snapshot.paramMap.get('val');
    //this.PaginaActual = this.P_Acceso.checkLocal('inicio');

    if (id == null && val == null) {
      this.randomImageUrl = this.RandomImage();
      this.selectToday();
    } else {
      let select = {
        IdServicio: id,
        Servicio: val,
      };
    }

    this.ListarEstado();
    this.ServiciosGestor();
    this.cargarEstadosXRol(this.Usuario.ges_rol);
    this.llamarSinGestionar2();
    this.ListarElementosContGenerado(1);
  }

  cargarEstadosXRol(valor: string) {
    this.api
      .GetRolEstadosFracionadoFiltro(valor, 1)
      .pipe(
        map((tracks) => {
          this.valor = tracks['data'][0].detalle;
          this.ListadoEstados(this.valor);
          this.GetFiltrarElemento(this.BuscarForms.value);
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  ListadoEstados(
    detalle: Array<{ est_id: number; rol_estado_id?: number; rol_id?: number; rol_est_observacion?: string }> = []
  ) {
    // Limpia listas
    this.ListaEstadosRecuperados = [];
    this.DatosTemporalesBusquedaM = [];
    this.Estados.ListarElementos(0, 0)
      .pipe(
        map((resp: any) => {
          const datos: Array<{ est_id: number; est_descripcion?: string; ests_descripcion?: string }> =
            Array.isArray(resp) ? resp : (resp?.data ?? []);

          // Indices por ID (numéricos)
          const idsDetalle = new Set<number>((detalle ?? []).map(d => Number(d.est_id)));
          const detById = new Map<number, any>((detalle ?? []).map(d => [Number(d.est_id), d]));

          // SOLO los estados cuyo est_id esté en 'detalle'
          const base = datos.filter(d => idsDetalle.has(Number(d.est_id)));

          // Mapea manteniendo la descripción del catálogo y los datos del detalle
          this.ListaEstadosRecuperados = base.map(d => {
            const id = Number(d.est_id);
            const det = detById.get(id);
            return {
              est_id: id,
              est_descripcion: d.est_descripcion ?? d.ests_descripcion ?? ''
            };
          });
          // (si necesitas la copia temporal)
          this.DatosTemporalesBusquedaM = this.ListaEstadosRecuperados.map(x => ({ ...x }));
          return this.ListaEstadosRecuperados;
        })
      )
    .subscribe();
  }

  // Menu: ResultadoMenuI[] = this.permisos.menu;
  // PaginaActual2: ResultadoMenuI = this.Menu.find((elemento) => {
  //   return elemento.men_url === 'gestionesrealizadas';
  // }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  // LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  // PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES (CONTRATOS GENERADOS) *****************************************************************
  BuscarFormsContratoGenerado = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    gestor: new FormControl(0, Validators.required),
  });

  ResetBuscarFormsContratoGenerado() {
    this.BuscarFormsContratoGenerado.reset({
      identificacion: '',
      nombres_persona: '',
      gestor: 0
    });
  }
  
  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListarElementosContGenerado(num: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    if (num === 1) {
      this.FraccionDatos = 0;
    }
    let datos = this.BuscarFormsContratoGenerado.value;

    let filtro: FiltroAsignacionesGestoresContratos = {
      identificacion: (datos.identificacion == ''
        ? '0'
        : datos.identificacion)!,
      nombres_persona: (datos.nombres_persona == ''
        ? '0'
        : datos.nombres_persona)!,
      // cartera: [7,10],
      gestor: datos.gestor!,
      tipo: 0,
    }
    this.loading = true;
    this.ListaContrato = [];
    this.api
      .GetContratosGestorFiltro(filtro)
      .pipe(
        map((tracks) => {
          this.ListaContrato = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaContrato.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
            this.ContadorDatosGeneral = 0;
            this.ContadorDatos = 0;
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaContrato.length;
            this.FraccionarValores(this.ListaContrato, this.ConstanteFraccion);
          }
          CargandoLoad.classList.remove('modal--show');
        }),
        catchError((error) => {
          this.loading = false;
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }
  
  // ****************************************** CONTRATO (CONTROLES) *****************************************************************
  Generar(datos: any) {
    this.router.navigate([
      '/clientecontrato',
      datos.cont_id,
      datos.cont_ruc,
      datos.per_id,
      datos.cont_gestorquegenera
    ]);
  }

  VisualizarCG(datos: any) {
    console.log(datos.cont_id);
    this.router.navigate([
      '/clientecontrato',
      datos.cont_id,
      datos.per_id,
      datos.serv_id,
      datos.cont_gestorquegenera,
      datos.gest_id
    ]);
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  FirltroPor: string = '';
  TextoFiltro = new FormControl({ value: '', disabled: true }, [
    Validators.required,
  ]);

  FiltrarPor(filtro: string) {
    this.FirltroPor = filtro;
    this.TextoFiltro.patchValue('');
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;

    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;

    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;

    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;

    ThIdentificacion.style.color = '';
    ThNombreRazonSocial.style.color = '';
    ThGCGenerado.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;

    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;

    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.identificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
      }
    }

    if (this.FirltroPor === 'Nombre / Razon Social') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.nombres_per.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThNombreRazonSocial.style.color = 'red';
      } else {
        ThNombreRazonSocial.style.color = '';
      }
    }

    if (this.FirltroPor === 'Gestor Cont. Generado') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaContrato.filter((elemento) => {
          return elemento.gestor.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }
      if (contador != 0) {
        ThGCGenerado.style.color = 'red';
      } else {
        ThGCGenerado.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion'
    ) as HTMLInputElement;
    const ThNombreRazonSocial = document.getElementById(
      'ThNombreRazonSocial'
    ) as HTMLInputElement;
    const ThGCGenerado = document.getElementById(
      'ThGCGenerado'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    ThNombreRazonSocial.style.color = '';
    ThGCGenerado.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }

  /////////////////////////////////////// ANIMACION IMAGEN //////////////////////////////////////////////////
  imageUrls: string[] = [
    // 'home0.gif',
    // 'home1.gif',
    // 'home2.gif',
    'home3.gif',
    // 'home4.gif',
    'home5.gif',
    'home6.gif',
    'home7.gif',
    'home8.gif',
    // 'home9.gif',
    // 'home10.gif',
    // 'home11.gif',
    'home12.gif',
    // 'home13.gif',
    'home14.gif',
    'home15.gif',
    'home16.gif',
    'home17.gif',
    'home18.gif',
    'home19.gif',
    'home20.gif',
    'home21.gif',
    'home22.gif',
    'home23.gif',
  ];

  randomImageUrl: string = '';
  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  Servicio: ResultadoServicioI[] = this.permisos.servicio;

  RandomImage(): string {
    const randomIndex = Math.floor(Math.random() * this.imageUrls.length);
    return this.imageUrls[randomIndex];
  }

  FechaCalendario: any;
  onDateSelection(date: NgbDateStruct) {
    console.log('Selected date:', date);
  }

  selectToday() {
    const today = new Date();
    this.FechaCalendario = {
      year: today.getFullYear(),
      month: today.getMonth() + 1,
      day: today.getDate(),
    };
  }

  public generateDayWiseTimeSeries(baseval: any, count: any, yrange: any) {
    var i = 0;
    var series = [];
    while (i < count) {
      var y =
        Math.floor(Math.random() * (yrange.max - yrange.min + 1)) + yrange.min;

      series.push([baseval, y]);
      baseval += 86400000;
      i++;
    }
    return series;
  }

  /////////////////////////////////////// BARRA FILTROS //////////////////////////////////////////////////
  BuscarForms = new FormGroup({
    gestor: new FormControl('0', Validators.required),
    estado: new FormControl('0', Validators.required),
    servicio: new FormControl(0, Validators.required),
    fecha_inicial: new FormControl('', Validators.required),
    fecha_final: new FormControl('', Validators.required),
    todas: new FormControl(false, Validators.required),
  });

  ResetBuscarForms() {
    this.BuscarForms.reset({
      gestor: '0',
      estado: '0',
      servicio: 0,
      fecha_inicial: '',
      fecha_final: '',
      todas: false,
    });
    this.ListaGestionXEstados = [];
    this.ListaGestion = [];
    this.GetFiltrarElemento(this.BuscarForms.value);
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }

  FraccionarValores(datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      this.EncerarVariablesPaginacion();
      this.ContadorDatos = datos.length;
      this.DatosTemporales = datos;
      this.RangoPaginacion = rango;
      this.FinalPaginacion = rango;
      this.DatosCargaMasiva = datos.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    } else {
      this.DatosCargaMasiva = this.DatosTemporales.slice(
        this.InicioPaginacion,
        this.FinalPaginacion
      );
    }
  }

  ServiciosGestor() {
    for (let datos of this.Servicio) {
      let servicio: any = {
        serv_id: Number(datos.serv_id),
        serv_descripcion: datos.serv_descripcion,
        serv_nombre: datos.serv_nombre,
        tippserv_nombre: datos.tippserv_nombre,
      };
      this.ServicioGestor.push(servicio);
      this.TodasServicios.push(servicio.serv_id);
    }
  }

  // ****************************************** ADMINISTRADORES  *****************************************************************
  ServicioSelect: string = '';
  // InicioDatosAdmin: any | null = null;

  EncerarVariables() {
    let id = this.route.snapshot.paramMap.get('id');
    let val = this.route.snapshot.paramMap.get('val');

    if (id == null && val == null) {
      this.ServicioSelect = '';
      this.ResetBuscarForms();
    } else {
      this.router.navigate(['/inicio']);
    }
  }

  ListaGestion: any[] = [];
  ListaGestionXEstados: any[] = [];
  DatosTemporalesBusqueda: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  GetFiltrarElemento(datos: any) {
    let filtro: FiltroGestion = {
      tipo: 1,
      identificacion: ('0')!,
      nombres_persona: ('0'),
      servicio: datos.servicio == '0' ? this.TodasServicios : [Number(datos.servicio)],
      gestor: datos.gestor,
      estado: (datos.estado == 0 ? 0 : Number(datos.estado)),
      fecha_inicial: datos.fecha_inicial == '' ? this.fechas.fechaMinDate() : datos.fecha_inicial,
      fecha_final: datos.fecha_final == '' ? this.fechas.fechaMinDate() : datos.fecha_final,
      ultima_gestion: '1',
    };
    datos.ultima_gestion = datos.ultima_gestion == true ? '1' : '0';
    this.ListaGestion = [];
    this.ListaGestionar = [];
    this.loading = true;
    this.api
      .GetGestionFracionadoMensual(filtro)
      .pipe(
        map((tracks) => {
          this.ListaGestion = tracks['data'];
          console.log(this.ListaGestion)
          this.DatosTemporalesBusqueda = tracks['data'];
          this.buildEstadosConConteo();
          if (this.ListaGestion.length === 0) {
            this.loading = false;
            //this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestion.length;
            this.FraccionarValores(this.ListaGestion, this.ConstanteFraccion);
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

  ListaEstado: EstadoI[] = [];
  ListarEstado() {
    this.ListaEstado = [];
    this.api
      .GetEstadoFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaEstado = tracks['data'];
          this.buildEstadosConConteo();
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

  estadosConConteo: Array<EstadoI & { cantidad: number }> = [];
  EstadosConConteo: ConteoEstado[] = [];

  correcionDashboard() {
    for (const item of this.ListaEstadosRecuperados) {
      this.ejecutar(item.est_id, item.est_descripcion);
    }
    console.log(this.EstadosConConteo)
  }
  TituloDasjboard!:string;
  ejecutar(valor: number, descripcion: string) {
    let filtro: FiltroGestion = {
      tipo: 1,
      identificacion: ('0')!,
      nombres_persona: ('0'),
      servicio: this.TodasServicios,
      gestor: 0,
      estado: Number(valor),
      fecha_inicial: this.fechas.fechaMinDate(),
      fecha_final: this.fechas.fechaMinDate(),
      ultima_gestion: '1',
    };
    this.ListaGestion = [];
    this.ListaGestionar = [];
    this.loading = true;
    this.api
      .GetGestionFracionadoMensual(filtro)
      .pipe(
        map((tracks) => {
          let cv: ConteoEstado;
          if (descripcion === "SIN GESTIONAR") {
            cv = {
              est_id: valor,
              valor: this.listaGestionarinit.length ?? 0,
              descripcion: descripcion
            };
          } else {
            cv = {
              est_id: valor,
              valor: tracks['data'].length ?? 0,
              descripcion: descripcion
            };
          }
          const i = this.EstadosConConteo.findIndex(x => x.est_id === valor);
          if (i >= 0) {
            this.EstadosConConteo[i] = cv;
          } else {
            this.EstadosConConteo.push(cv);
          }

          if (this.ListaGestion.length === 0) {
            this.loading = false;
          } else {
            this.loading = false;
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();

  }

  buildEstadosConConteo() {
    this.correcionDashboard();
  }

  colorIconById: Record<number, IconCfg> = {
    // Ajusta a tus est_id reales
    1: { color: '#6c757d', icon: 'bi-dash-circle' },              // NO DESEA
    2: { color: '#dc3545', icon: 'bi-x-circle' },                 // NO CALIFICA
    3: { color: '#0d6efd', icon: 'bi-telephone' },                // CONTESTA
    4: { color: '#6c757d', icon: 'bi-telephone-x' },              // NO CONTESTA
    5: { color: '#0dcaf0', icon: 'bi-clock-history' },            // SEGUIMIENTO
    6: { color: '#20c997', icon: 'bi-graph-up' },                 // NEGOCIACIÓN
    7: { color: '#6610f2', icon: 'bi-send-check' },               // ENVIADO A GENERAR
    8: { color: '#198754', icon: 'bi-file-earmark-text' },        // CONTRATO GENERADO
    9: { color: '#0d6efd', icon: 'bi-file-earmark-arrow-down' },  // CONTRATO INGRESADO
    10: { color: '#ffc107', icon: 'bi-mortarboard' },             // CAPACITACIÓN
    11: { color: '#198754', icon: 'bi-bag-check' },               // VENDIDO
  };

  colorIconByName: Record<string, IconCfg> = {
    'NO DESEA': { color: '#6c757d', icon: 'bi-dash-circle' },
    'NO CALIFICA': { color: '#dc3545', icon: 'bi-x-circle' },
    'CONTESTA': { color: '#0d6efd', icon: 'bi-telephone' },
    'NO CONTESTA': { color: '#6c757d', icon: 'bi-telephone-x' },
    'SEGUIMIENTO': { color: '#0dcaf0', icon: 'bi-clock-history' },
    'NEGOCIACIÓN': { color: '#20c997', icon: 'bi-graph-up' },
    'ENVIADO A GENERAR': { color: '#6610f2', icon: 'bi-send-check' },
    'CONTRATO GENERADO': { color: '#198754', icon: 'bi-file-earmark-text' },
    'CONTRATO INGRESADO': { color: '#0d6efd', icon: 'bi-file-earmark-arrow-down' },
    'CAPACITACIÓN': { color: '#ffc107', icon: 'bi-mortarboard' },
    'VENDIDO': { color: '#198754', icon: 'bi-bag-check' },
    'VOLVER A LLAMAR': { color: '#c61d06ff', icon: 'bi-telephone-inbound' },
    'SIN GESTIONAR': { color: '#630702ff', icon: 'bi-telephone-outbound' },
  };

  colorIconByIdSeguimiento: Record<number, IconCfg> = {
    // Ajusta a tus ests_id reales
    1: { color: '#6c757d', icon: 'bi-file-text' },                // SIN GENERAR
    2: { color: '#0dcaf0', icon: 'bi-file-earmark-text' },        // GENERADO
    3: { color: '#20c997', icon: 'bi-file-earmark-post' },        // FIRMADO
    4: { color: '#dc3545', icon: 'bi-file-earmark-x' },           // DOCUMENTOS INCORRECTOS
    5: { color: '#ff8000', icon: 'bi-folder-x' },                 // FALTA DOCUMENTOS
    6: { color: '#008000', icon: 'bi-send-check' },               // DOCUMENTOS ENVIADOS
    7: { color: '#6610f2', icon: 'bi-check' },                    // APRUEBA EQUIFAX
    8: { color: '#198754', icon: 'bi-x-circle' },                 // NO APRUEBA EQUIFAX
    9: { color: '#0d6efd', icon: 'bi-people' },                   // USUARIOS ENTREGADOS
    10: { color: '#ffc107', icon: 'bi-journal-bookmark' },        // CAPACITACIÓN
    11: { color: '#ffa500', icon: 'bi-door-open' },               // LLAMADA DE BIENVENIDA
    12: { color: '#ffffff', icon: 'bi-pencil-square' },           // CORREGIR INFORMACIÓN
  };

  colorIconByNameSeguimiento: Record<string, IconCfg> = {
    'SIN GENERAR': { color: '#6c757d', icon: 'bi-file-text' },
    'GENERADO': { color: '#0dcaf0', icon: 'bi-file-earmark-text' },
    'FIRMADO': { color: '#20c997', icon: 'bi-file-earmark-post' },
    'DOCUMENTOS INCORRECTOS': { color: '#dc3545', icon: 'bi-file-earmark-x' },
    'FALTA DOCUMENTOS': { color: '#ff8000', icon: 'bi-folder-x' },
    'DOCUMENTOS ENVIADOS': { color: '#008000', icon: 'bi-send-check' },
    'APRUEBA EQUIFAX': { color: '#6610f2', icon: 'bi-check' },
    'NO APRUEBA EQUIFAX': { color: '#198754', icon: 'bi-x-circle' },
    'USUARIOS ENTREGADOS': { color: '#0d6efd', icon: 'bi-people' },
    'CAPACITACIÓN': { color: '#ffc107', icon: 'bi-journal-bookmark' },
    'LLAMADA DE BIENVENIDA': { color: '#ffa500', icon: 'bi-door-open' },
    'CORREGIR INFORMACIÓN': { color: '#ffffff', icon: 'bi-pencil-square' }
  };

  getCfg(e: any): IconCfg {
    const byId = this.colorIconById?.[Number(e?.est_id)];
    if (byId) return byId;
    const name = (e?.descripcion ?? '').toString().trim().toUpperCase();
    return this.colorIconByName?.[name] ?? { color: '#6c757d', icon: 'bi-circle' };
  }

  buscarGestiones(est_id: number) {
    console.log(est_id);
    this.buscarXEstado(String(est_id));
  }

  estado!: EstadoI;
  buscarXEstado(valor: string) {
    this.ListarEstado();
    this.BuscarForms.get('estado')!.setValue(valor);
    this.ListaEstado = [];
    this.api
      .GetEstadoFracionadoFiltro(valor, 2)
      .pipe(
        map((tracks) => {
          this.estado = tracks['data'][0];
          this.TituloDasjboard=this.estado?.est_descripcion!;
          if (this.estado.est_descripcion === 'SIN GESTIONAR') {
            this.banderaSinGestion = 'S';
            let buscar: any = {
              identificacion: '0',
              nombres_persona: '0',
              servicio: 0,
              gestor: this.Usuario.ges_id,
            };
            this.llamarSinGestionar(buscar);
          }
          else {
            this.banderaSinGestion = 'N';
            console.log(this.BuscarForms.value)
            this.GetFiltrarElemento2(this.BuscarForms.value);
          }
        }),
        catchError((error) => {
          this.loading = false;
          //this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  buscarXEstadoDashboard(valor: string) {
    this.GetFiltrarElemento2(this.BuscarForms.value);
  }

  ListarElementos(valor: number) {
    this.TituloDasjboard='';
    if (valor > 0) {
      this.GetFiltrarElemento(this.BuscarForms.value);
    }
  }

  ListaGestores: GestorI[] = [];
    ListarGestoresObj() {
    this.ListaGestores = [];
    this.api
      .GetGestoresFracionadoFiltro('g', 20)
      .pipe(
        map((tracks) => {
          this.ListaGestores = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  ListarGestores() {
    this.ListaGestores = [];
    this.api
      .GetGestoresFracionadoFiltro('g', 20)
      .pipe(
        map((tracks) => {
          this.ListaGestores = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BuscarInfPersona(dato: any, valor: number) {
    console.log(dato.identificacion + ' ' + valor)
    this.router.navigate([
      '/gestiones',
      dato.per_id,
      dato.serv_id,
      dato.ges_id,
      dato.identificacion
    ]);
  }

  GetFiltrarElemento2(datos: any) {
    let filtro: FiltroGestion = {
      tipo: 1,
      identificacion: ('0')!,
      nombres_persona: ('0'),
      servicio: this.TodasServicios,
      gestor: datos.gestor,
      estado: datos.estado,
      fecha_inicial: datos.fecha_inicial == '' ? this.fechas.fechaMinDate() : datos.fecha_inicial,
      fecha_final: datos.fecha_final == '' ? this.fechas.fechaMinDate() : datos.fecha_final,
      ultima_gestion: '1',
    };

    datos.ultima_gestion = datos.ultima_gestion == true ? '1' : '0';
    this.ListaGestionXEstados = [];
    this.loading = true;
    this.DatosTemporalesBusqueda = [];
    this.api
      .GetGestionFracionadoMensual(filtro)
      .pipe(
        map((tracks) => {
          this.ListaGestionXEstados = tracks['data'];
          console.log(this.ListaGestionXEstados)
          this.BuscarForms.get('estado')!.patchValue(datos.estado);
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionXEstados.length === 0) {
            this.loading = false;
            //this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionXEstados.length;
            this.FraccionarValores(this.ListaGestionXEstados, this.ConstanteFraccion);
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BtnNextUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
      //this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      //this.ListarElementos(2);
    }

    if (this.InicioPaginacion >= this.RangoPaginacion) {
      this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
      this.FraccionarValores();
    }
  }

  onGestionar(row: any, event?: MouseEvent) {
    event?.stopPropagation();
    console.log(row);
    this.router.navigate([
      '/gestiones',
      row.Gestion.Persona.per_identificacion,
      row.Gestion.serv_id,
      row.Gestion.gest_id,
    ]);
  }

  clickRuc(ruc: string, event?: MouseEvent) {
    event?.stopPropagation();
    console.log('hola' + ruc);
  }
  ListaGestionar: any[] = [];
  banderaSinGestion: string = '';

  llamarSinGestionar(datos: any) {
    let filtro: FiltroAsignacionesGestoresGestion = {
      identificacion: (datos.identificacion == ''
        ? '0'
        : datos.identificacion)!,
      nombres_persona: (datos.nombres_persona == ''
        ? '0'
        : datos.nombres_persona)!,
      servicio:
        datos.servicio == 0 ? this.TodasServicios : [Number(datos.servicio)],
      gestor: datos.gestor!,
      tipo: 0,
    }
    //this.loading = true;
    this.ListaGestionar = [];
    this.api
      .GetAsignacionGestorFiltroSinGestion(filtro)
      .pipe(
        map((tracks) => {
          this.ListaGestionar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionar.length === 0) {
            this.loading = false;
            //this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionar.length;
            this.FraccionarValores(this.ListaGestionar, this.ConstanteFraccion);
          }
        }),
        catchError((error) => {
          this.loading = false;
          console.error('Error capturado:', error);
          //this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
      .subscribe();
  }

  listaGestionarinit: any[] = [];
  llamarSinGestionar2() {
    let filtro: FiltroAsignacionesGestoresGestion = {
      identificacion: '0',
      nombres_persona: '0',
      servicio: this.TodasServicios,
      gestor: Number(this.Usuario.ges_id.toString()),
      tipo: 0,
    }
    this.listaGestionarinit = [];
    this.api
      .GetAsignacionGestorFiltroSinGestion(filtro)
      .pipe(
        map((tracks) => {
          this.listaGestionarinit = tracks['data'];
          if (this.listaGestionarinit.length === 0) {
            this.loading = false;
            //this.alerta.NoExistenDatos();
          } else {
          }
        }),
        catchError((error) => {
          this.loading = false;
          console.error('Error capturado:', error);
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }
}

type IconCfg = { color: string; icon: string };
interface ConteoEstado {
  est_id: number;
  valor: number;
  descripcion?: string;
}

interface ConteoEstadoSeguimiento {
  ests_id: number;
  valor: number;
  descripcion?: string;
}



