import { Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  FormArray
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { catchError, forkJoin, map, of } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import {
  ResultadoServicioI,
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { ApiService } from 'src/app/service/api.service';
import {
  PersonaI,
  EstadoI,
  CorreoI,
  TelefonoI,
  DireccionI,
  Persona_Gestor_ServicioI,
  GestionarPropio,
  GestorI,
  Tipo_CorreoI,
  Tipo_DireccionI,
  Tipo_TelefonoI,
  FiltroAsignacionesGestoresGestion,
  FiltroGestion,
  CalificacionI,
  ServicioI, DataRoot,
  CalificadorI,
  ScoreI,
  Producto_ServicioI,
  Plan_ServicioI,
  EstadoSeguimientoI,
  Tipo_ServicioI,
  Medio_ContactadoI,
  Tipo_GestionI,
  Actividad_ComercialI
} from 'src/app/Modelos/response.interface';
import { Estados } from 'src/app/Clases/Estados';

@Component({
  selector: 'app-gestiones',
  templateUrl: './gestiones.component.html',
  styleUrl: './gestiones.component.css'
})

export class GestionesComponent implements OnInit {
  Object = Object;
  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public fechas: Fechas,
    private route: ActivatedRoute,
    public validar: TipoDeTexto,
    private router: Router,
    private Estados: Estados
  ) { }

  identificacionBusqueda = '';
  banderaBotonGuradar = false;
  visibleCamposGestion = true;
  razon='';

  buscarPersona(datos: any) {
    console.log(datos)
    this.api
      .GetBusquedaExternaMod(datos.identificacion, Number(datos.tipo), Number(datos.servicio))
      .pipe(
        map((tracks) => {
          if (Number(tracks.data.exito) === 404) {
            this.AbrirModalInsertPeople(datos.identificacion, Number(datos.servicio), Number(datos.tipo));
            this.consultarServicioR(Number(datos.servicio).toString(), (dato) => {
              this.InformacionForms.patchValue({
                tipo_servicio: dato.tippserv_nombre,
                servicio: dato.serv_nombre,
                descripcion: dato.serv_descripcion,
              });
            });

          } else {
            const v: DataRoot = tracks.data.data;
            this.ListaTelefonos = v.informacionExterna.telefonos;
            this.ListaDirecciones = v.informacionExterna.direcciones;
            this.ListaCorreos = v.informacionExterna.correos;
            this.PersonaInf = v.informacionInterna;
            this.AsignacionInf = v.informacionpsg;
            console.log(this.AsignacionInf.serv_id + '.........................');

            //this.tipoSe=datos.asignacion.tipo_servicio.idtipo;
            //this.ListarServicioObjeto(datos.asignacion.tipo_servicio.idtipo);
            this.Persona = this.PersonaInf!.per_nombrecompleto;
            this.consultarServicioR(this.AsignacionInf.serv_id.toString(), (dato) => {
              this.InformacionForms.patchValue({
                tipo_servicio: dato.tippserv_nombre,
                servicio: dato.serv_nombre,
                descripcion: dato.serv_descripcion,
              });
            });

            this.GestionLlamadaForms.patchValue({
              gest_estadoruc: v.informacionSriInterno.infosri_estadoruc,
              gest_nombrecomercial: v.informacionSriInterno.infosri_nombrecomercial,
              gest_nombrereplegal: v.informacionSriInterno.infosri_nombrereplegal,
              gest_cedulareplegal: v.informacionSriInterno.infosri_cedulareplegal,
              gest_actividadeconomica: v.informacionSriInterno.infosri_actividadeconomica,
              gest_tipoContribuyente: v.informacionSriInterno.infosri_tipocontribuyente,
              ges_id: Number(this.Usuario.ges_id)
            });
            if (this.Usuario.ges_id === this.AsignacionInf.ges_idasignado || this.Usuario.ges_rol === "SUPERVISOR") {
              this.banderaBotonGuradar = false;
              this.ActDesControles(1);

            } else {
              this.banderaBotonGuradar = true;
              this.ActDesControles(0);
            }

            this.GestionLlamadaForms.get('serv_id').patchValue(this.AsignacionInf.serv_id);
            //this.GestionLlamadaForms.get('gest_servicioTid').patchValue(this.AsignacionInf.serv_id);
            this.GestionLlamadaForms.get('pgs_id').patchValue(this.AsignacionInf.pgs_id);
            this.GestionLlamadaForms.get('gest_id_gestor_asign').patchValue(v.informacionpsg.ges_idasignado);
            this.ServiciosGestor();
            this.GestionLlamadaForms.get('per_id').patchValue(this.PersonaInf.per_id);
            this.buscarTipoServicio2(this.AsignacionInf.serv_id);
            this.ListarServicioObjeto(this.idtipoServicio);
            this.BuscarInfAdicional(5);
          }
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
          console.log(error)
        })
      )
    .subscribe();
  }

  tipoBusqueda: any[] = [
    { id: 1, name: 'Cedula', value: '1' },
    { id: 2, name: 'Ruc', value: '2' },
    { id: 3, name: 'Pasaporte', value: '3' },
  ];

  bnadera!: string;
  esEmpresaSeleccionada: boolean = true;

  // --- NUEVO: flags de control ---
  private origenAccion: 'UltimaGestion' | 'VerGestion' | 'Otro' = 'Otro';
  private modoEstados: 'baja' | 'normal' = 'normal';

  // Muestra el combo solo en los casos pedidos
  get debeMostrarSelectEstado(): boolean {
    const esBajaYDesea =
      this.PersonaInf?.per_estado === 'CONTRATO DADO DE BAJA' &&
      this.PersonaInf?.per_esdesea === '1';

    const noGenerado = this.PersonaInf?.per_escontgenerado === '0';

    if (esBajaYDesea) {
      return this.origenAccion === 'UltimaGestion' || this.origenAccion === 'VerGestion';
    }
    return !!noGenerado;
  }

  // Lista que debe verse en el select
  get estadosParaSelect(): any[] {
    return this.modoEstados === 'baja'
      ? this.ListaEstadosRecuperadosContNoGenerado
      : this.ListaEstadosRecuperados;
  }

  // Calcula modo y, si corresponde, limpia est_id para forzar "Seleccione..."
  private configurarEstadosVisibles(): void {
    const esBajaYDesea =
      this.PersonaInf?.per_estado === 'CONTRATO DADO DE BAJA' &&
      this.PersonaInf?.per_esdesea === '1';
    const noGenerado = this.PersonaInf?.per_escontgenerado === '0';

    if (esBajaYDesea && (this.origenAccion === 'UltimaGestion' || this.origenAccion === 'VerGestion')) {
      this.modoEstados = 'baja';
      // fuerza placeholder cuando vienes por Ult/Ver gestión en BAJA
      this.GestionLlamadaForms.get('est_id')?.reset('');
    } else if (noGenerado) {
      this.modoEstados = 'normal';
    } else {
      this.modoEstados = 'normal';
    }
  }

  ngOnInit(): void {
    console.log(this.Usuario.ges_rol);
    this.cargarEstadosXRol(this.Usuario.ges_rol);
    this.cargarEstadosXRolBaja(this.Usuario.ges_rol);
    this.ListarEstado();
    this.ListarTipoS();
    this.ListarTipoGestion();
    this.ListarMedioContactado();
    this.ListarActividadComercial();
    let id = this.route.snapshot.paramMap.get('id');
    let per = this.route.snapshot.paramMap.get('per');
    let serv = this.route.snapshot.paramMap.get('serv');
    let ges = this.route.snapshot.paramMap.get('ges');
    let ruc = this.route.snapshot.paramMap.get('ruc');
    this.GestionLlamadaForms.get('gest_cuentaCservicio').setValue(this.CuentaServicioOpc[0].id);
    //this.GestionLlamadaForms.get('gest_servicioTid').setValue(this.ListaSb[0].serv_id);

    if (ruc != null) {
      this.bnadera = '4'

      //this.ListarServicioObjeto()
    } else {
      this.bnadera = '3'
    }

    const currentUrl = this.router.url;

    if (currentUrl.includes('nuevaGestion')) {
      this.ListarServicioT();
      this.TituloFormulario = 'Agregar';

    } else {

      this.DireccionesForms.get('pais_id')?.valueChanges.subscribe(pais_id => {
        this.ProvinciaList = [];
        this.CantonList = [];
        this.ParroquiaList = [];
        this.DireccionesForms.patchValue({ pro_id: '', cant_id: '', parr_id: '' });
        if (pais_id) this.ListarProvincia(pais_id);
      });

      this.DireccionesForms.get('pro_id')?.valueChanges.subscribe(pro_id => {
        this.CantonList = [];
        this.ParroquiaList = [];
        this.DireccionesForms.patchValue({ cant_id: '', parr_id: '' });
        if (pro_id) this.ListarCanton(pro_id);
      });

      this.DireccionesForms.get('cant_id')?.valueChanges.subscribe(cant_id => {
        this.ParroquiaList = [];
        this.DireccionesForms.patchValue({ parr_id: '' });
        if (cant_id) this.ListarParroquia(cant_id);
      });

      if (id == 'O') {
        this.PaginaEstilo = id;
      } else {
        if (this.bnadera === '4') {
          console.log('4');
          this.buscarTipoServicio(Number(serv));
          let varin = {
            identificacion: ruc,
            serv_id: Number(serv)
          };
          this.BuscarInfPersona2(varin, 0);
        }
        if (per && serv && ges && this.bnadera === '3') {
          console.log('3');
          this.origenAccion = 'VerGestion';
          this.buscarTipoServicio(Number(serv));
          let varin = {
            identificacion: per,
            serv_id: Number(serv)
          };
          this.BuscarInfPersona(varin, 0);
          if (ges != '0') {
            let filtro: FiltroGestion = {
              tipo: 10,
              identificacion: '0',
              nombres_persona: '0',
              servicio: [0],
              gestor: Number(ges),
              estado: 0,
              fecha_inicial: this.fechas.fecha(),
              fecha_final: this.fechas.fecha(),
              ultima_gestion: '1'
            };
            this.api
              .GetGestionFracionadoFiltro(filtro)
              .pipe(
                map((tracks) => {
                  let datos = tracks['data'];
                  console.log(JSON.stringify(datos, null, 2));
                  this.CargarElementoUltGestion(datos, 0);
                  this.configurarEstadosVisibles();
                }),
                catchError((error) => {
                  this.loading = false;
                  this.alerta.ErrorAlRecuperarElementos();
                  throw new Error(error);
                })
              )
            .subscribe();
          }

        } else {
          this.ServiciosGestor();

          if (this.Rol == 'ADMINISTRADOR' || this.Rol == 'SUPERVISOR' || this.Rol == 'COORDINADOR' || this.Rol == 'AUXILIAR COORDINADOR') {

            this.GetFiltrarElemento(this.BuscarForms.value);

          } else {
            this.ListarElementos(1);
          }

        }
      }

    }

    // Detecta cambios en el checkbox
    this.PersonaForms.get('per_esempresa')?.valueChanges.subscribe(valor => {
      this.esEmpresaSeleccionada = valor;
    });

    // Cargar valor inicial (por si ya viene del patchValue)
    this.esEmpresaSeleccionada = this.PersonaForms.get('per_esempresa')?.value;
  }

  valor: any[] = [];
  cargarEstadosXRol(valor: string) {
    this.api
      .GetRolEstadosFracionadoFiltro(valor, 1)
      .pipe(
        map((tracks) => {
          this.valor = tracks['data'][0].detalle;
          this.ListadoEstados(this.valor);
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  cargarEstadosXRolBaja(valor: string) {
    this.api
      .GetRolEstadosFracionadoFiltro(valor, 1)
      .pipe(
        map((tracks) => {
          this.valor = tracks['data'][0].detalle;
          this.ListadoEstadosContNoGenerado(this.valor);
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  ListaEstadosRecuperados: any[] = [];
  DatosTemporalesBusquedaM: any[] = [];
  ListaEstadosRecuperadosAutomatico: any[] = [];
  DatosTemporalesBusquedaMAutomatico: any[] = [];
  ListaEstadosRecuperadosContNoGenerado: any[] = [];
  DatosTemporalesBusquedaMContNoGenerado: any[] = [];

  ListadoEstados(
    detalle: Array<{ est_id: number; rol_estado_id?: number; rol_id?: number; rol_est_observacion?: string }> = []
  ) {
    // Limpia listas
    this.ListaEstadosRecuperados = [];
    this.DatosTemporalesBusquedaM = [];
    this.Estados.ListarElementos(0, 0)
      .pipe(
        map((resp: any) => {

          const datos: Array<{ est_id: number; est_descripcion?: string; ests_descripcion?: string; }> =
            Array.isArray(resp) ? resp : (resp?.data ?? []);

          // const datos: Array<{ est_id: number; est_descripcion?: string; ests_descripcion?: string; est_nivel?: string; }> =
          //   Array.isArray(resp) ? resp : (resp?.data ?? []);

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
              est_descripcion: d.est_descripcion ?? d.ests_descripcion ?? '',
              //est_nivel: d.est_nivel ?? ''
            };
          });
          // (si necesitas la copia temporal)
          this.DatosTemporalesBusquedaM = this.ListaEstadosRecuperados.map(x => ({ ...x }));
          return this.ListaEstadosRecuperados;
        })
      )
    .subscribe();
  }

  ListadoEstadosAutomaticoContrato(
    detalle: Array<{ est_id: number; rol_estado_id?: number; rol_id?: number; rol_est_observacion?: string }> = []
  ) {
    // Limpia listas
    this.ListaEstadosRecuperadosAutomatico = [];
    this.DatosTemporalesBusquedaMAutomatico = [];
    this.Estados.ListarElementos(0, 0)
      .pipe(
        map((resp: any) => {

          const datos: Array<{ est_id: number; est_descripcion?: string; ests_descripcion?: string; }> =
            Array.isArray(resp) ? resp : (resp?.data ?? []);

          // const datos: Array<{ est_id: number; est_descripcion?: string; ests_descripcion?: string; est_nivel?: string; }> =
          //   Array.isArray(resp) ? resp : (resp?.data ?? []);

          // Indices por ID (numéricos)
          const idsDetalle = new Set<number>((detalle ?? []).map(d => Number(d.est_id)));
          const detById = new Map<number, any>((detalle ?? []).map(d => [Number(d.est_id), d]));

          // SOLO los estados cuyo est_id esté en 'detalle'
          const base = datos.filter(d => idsDetalle.has(Number(d.est_id)));

          // Mapea manteniendo la descripción del catálogo y los datos del detalle
          this.ListaEstadosRecuperadosAutomatico = base.map(d => {
            const id = Number(d.est_id);
            const det = detById.get(id);
            return {
              est_id: id,
              est_descripcion: d.est_descripcion ?? d.ests_descripcion ?? '',
              //est_nivel: d.est_nivel ?? ''
            };
          });
          // (si necesitas la copia temporal)
          this.DatosTemporalesBusquedaMAutomatico = this.ListaEstadosRecuperadosAutomatico.map(x => ({ ...x }));
          return this.ListaEstadosRecuperadosAutomatico;
        })
      )
    .subscribe();
  }

  ListadoEstadosContNoGenerado(
    detalle: Array<{ est_id: number; rol_estado_id?: number; rol_id?: number; rol_est_observacion?: string }> = []
  ) {
    // Limpia listas
    this.ListaEstadosRecuperadosContNoGenerado = [];
    this.DatosTemporalesBusquedaMContNoGenerado = [];
    this.Estados.ListarElementos(0, 0)
      .pipe(
        map((resp: any) => {

          const datos: Array<{ est_id: number; est_descripcion?: string; ests_descripcion?: string; }> =
            Array.isArray(resp) ? resp : (resp?.data ?? []);

          // const datos: Array<{ est_id: number; est_descripcion?: string; ests_descripcion?: string; est_nivel?: string; }> =
          //   Array.isArray(resp) ? resp : (resp?.data ?? []);

          // Indices por ID (numéricos)
          const idsDetalle = new Set<number>((detalle ?? []).map(d => Number(d.est_id)));
          const detById = new Map<number, any>((detalle ?? []).map(d => [Number(d.est_id), d]));

          // SOLO los estados cuyo est_id esté en 'detalle'
          const base = datos.filter(d => idsDetalle.has(Number(d.est_id)));

          // Mapea manteniendo la descripción del catálogo y los datos del detalle
          this.ListaEstadosRecuperadosContNoGenerado = base.map(d => {
            const id = Number(d.est_id);
            const det = detById.get(id);
            return {
              est_id: id,
              est_descripcion: d.est_descripcion ?? d.ests_descripcion ?? '',
              //est_nivel: d.est_nivel ?? ''
            };
          });
          // (si necesitas la copia temporal)
          this.DatosTemporalesBusquedaMContNoGenerado = this.ListaEstadosRecuperadosContNoGenerado.map(x => ({ ...x }));
          return this.ListaEstadosRecuperadosContNoGenerado;
        })
      )
    .subscribe();
  }

  PaginaEstilo: string = '';
  Animacion() { }

  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Rol: string = this.Usuario.ges_rol;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  Servicio: ResultadoServicioI[] = this.permisos.servicio;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'gestiones';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;
  MostrarContactos: boolean = false;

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

  // ****************************************** CONTROLADORES PARA BUSQUEDA *****************************************************************
  OpcionesBusqueda: any[] = [
    { id: 1, name: 'Identificación', value: 1 },
    { id: 2, name: 'Nombre', value: 2 },
    { id: 3, name: 'Teléfono', value: 3 },
    { id: 4, name: 'Email', value: 4 },
    // { id: 5, name: 'CLI_ID', value: 5 },
  ];

  // ****************************************** CONTROLES *****************************************************************
  OpcionesPrioridades: any[] = [
    { id: 0, name: 'Ninguno', value: '0' },
    { id: 1, name: 'SI', value: '1' },
    { id: 2, name: 'NO', value: '2' },
  ];

  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    servicio: new FormControl(0, Validators.required),
    gestor: new FormControl(0, Validators.required),
  });

  busquedaForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    tipoServicio: new FormControl(0, Validators.required),
    servicio: new FormControl(0, Validators.required),
    tipo: new FormControl(0, Validators.required)
  });

  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      servicio: 0,
      gestor: 0
    });
  }

  ResetbusquedaForms() {
    this.busquedaForms.reset({
      identificacion: '',
      servicio: 0,
      tipo: 0
    });
  }

  ListaEstado: EstadoI[] = [];
  ListarEstado() {
    this.ListaEstado = [];
    this.api
      .GetEstadoFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaEstado = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  ListaCalificador: CalificadorI[] = [];
  ListarCalificador() {
    this.ListaCalificador = [];
    this.api
      .GetCalificadorFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaCalificador = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  SeleccionarCalificador() {
    let calif_id = this.GestionLlamadaForms.get('calif_id')?.value;
    this.ListaScore = [];

    this.GestionLlamadaForms.patchValue({
      sco_id: 0
    });

    if (calif_id) {
      this.ListarScores(calif_id);
    }
  }

  /*
  desabilitarC() {
    this.GestionLlamadaForms.get('gest_cuentaCservicio')?.disable();
    this.GestionLlamadaForms.get('gest_servicioTid').disable();
    this.GestionLlamadaForms.get('gest_califica').disable();
    this.GestionLlamadaForms.get('calif_id').disable();
    this.GestionLlamadaForms.get('sco_id').disable();
    this.GestionLlamadaForms.get('medio_contactado_id')?.disable();
    this.GestionLlamadaForms.get('prodserv_id').disable();
    this.GestionLlamadaForms.get('planserv_id').disable();
  }

  habilitarC() {
    this.GestionLlamadaForms.get('gest_cuentaCservicio')?.enable();
    this.GestionLlamadaForms.get('gest_servicioTid').enable();
    this.GestionLlamadaForms.get('gest_califica').enable();
    this.GestionLlamadaForms.get('calif_id').enable();
    this.GestionLlamadaForms.get('sco_id').enable();
    this.GestionLlamadaForms.get('medio_contactado_id')?.enable();
    this.GestionLlamadaForms.get('prodserv_id').enable();
    this.GestionLlamadaForms.get('planserv_id').enable();
  }
  */

  ListaScore: any[] = [];
  ListarScores(calif_id: number) {
    return this.api
      .GetScoreFracionadoFiltro(calif_id.toString(), 9)
      .pipe(map((tracks) => {
        this.ListaScore = tracks['data'];
      }))
    .subscribe();
  }

  ListaProducto: Producto_ServicioI[] = [];
  ListarProductoServicio() {
    this.ListaProducto = [];
    this.api
      .GetProductoServicioFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaProducto = tracks['data'];
          this.ListaProducto = this.ListaProducto.filter(
            x => x.serv_id == this.AsignacionInf.serv_id
          );
          console.log(this.ListaProducto);
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  SeleccionarServico() {
    let gest_servicioTid = this.GestionLlamadaForms.get('gest_servicioTid')?.value;
    this.ListaProductos = [];
    this.ListaPlan = [];

    this.GestionLlamadaForms.patchValue({
      prodserv_id: 0
    });


    if (gest_servicioTid) {
      this.ListarProducto(gest_servicioTid);
    }
  }

  SeleccionarProducto() {
    let prodserv_id = this.GestionLlamadaForms.get('prodserv_id')?.value;
    this.ListaPlan = [];

    // this.GestionLlamadaForms.patchValue({
    //   planserv_id: 0
    // });

    // if (prodserv_id) {
    //   this.ListarPlan(prodserv_id);
    // }
  }

  ListaProductos: any[] = [];
  ListarProducto(gest_servicioTid: number) {
    return this.api
      .GetProductoServicioFracionadoFiltro(gest_servicioTid.toString(), 9)
      .pipe(map((tracks) => {
        this.ListaProductos = tracks['data'];
      }))
    .subscribe();
  }

  ListaPlan: any[] = [];
  ListarPlan(prodserv_id: number) {
    return this.api
      .GetPlanServicioFracionadoFiltro(prodserv_id.toString(), 9)
      .pipe(map((tracks) => {
        this.ListaPlan = tracks['data'];
      }))
    .subscribe();
  }

  ListaGestores: GestorI[] = [];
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

  GetFiltrarElemento(datos: any) {
    let filtro: FiltroAsignacionesGestoresGestion = {
      tipo: 1,
      identificacion: (datos.identificacion.trim() == ''
        ? '0'
        : datos.identificacion.trim())!,
      nombres_persona: (datos.nombres_persona.trim() == ''
        ? '0'
        : datos.nombres_persona.trim())!,
      servicio:
        datos.servicio == '0' ? this.TodasServicios : [Number(datos.servicio)],
      gestor: datos.gestor
    };

    this.ListaGestionar = [];
    this.loading = true;
    this.api
      .GetAsignacionGestorFiltroGestion(filtro)
      .pipe(
        map((tracks) => {
          console.log(tracks['data']);
          this.ListaGestionar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionar.length;
            this.FraccionarValores(this.ListaGestionar, this.ConstanteFraccion);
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

  GenerarContrato(datos: any) {
    this.router.navigate([
      '/contrato',
      datos.identificacion,
      datos.serv_id,
      datos.ges_id,
      datos.per_id_ultima_gestion
    ]);
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaGestionar: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;
  PestanaActiva: string = 'telefonos';
  Resultado: string = '';
  Resultado2: string = '';

  ListarElementos(num: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    if (num === 1) {
      this.FraccionDatos = 0;
    }
    let datos = this.BuscarForms.value;
    let filtro: FiltroAsignacionesGestoresGestion = {
      identificacion: (datos.identificacion == ''
        ? '0'
        : datos.identificacion)!,
      nombres_persona: (datos.nombres_persona == ''
        ? '0'
        : datos.nombres_persona)!,
      servicio:
        datos.servicio == 0 ? this.TodasServicios : [Number(datos.servicio)],
      // cartera: [7,10],
      gestor: datos.gestor!,
      tipo: 0,
    }
    this.loading = true;
    this.ListaGestionar = [];
    this.api
      .GetAsignacionGestorFiltroGestion(filtro)
      .pipe(
        map((tracks) => {
          this.ListaGestionar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
            this.ContadorDatosGeneral = 0;
            this.ContadorDatos = 0;
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionar.length;
            this.FraccionarValores(this.ListaGestionar, this.ConstanteFraccion);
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

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona: string = '';

  EstadoRUC: any[] = [
    { id: 1, name: 'ACTIVO', value: 'ACTIVO' },
    { id: 2, name: 'SUSPENDIDO', value: 'SUSPENDIDO' },
    { id: 3, name: 'PASIVO', value: 'PASIVO' }
  ];

  ContestaOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  CuentaServicioOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  tipoPlanList: any[] = [
    { id: 0, name: 'NINGUNO', value: 'NINGUNO' },
    { id: 1, name: 'MENSUAL', value: 'MENSUAL' },
    { id: 2, name: 'PREPAGO', value: 'PREPAGO' },
    { id: 3, name: 'POSTPAGO', value: 'POSTPAGO' },
    { id: 4, name: 'ONETIME', value: 'ONETIME' },
  ];

  CalificaOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  PendienteVolverLlamarOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  LlamadaPendienteOpc: any[] = [
    { id: 0, name: 'NO', value: '0' },
    { id: 1, name: 'SI', value: '1' }
  ];

  GestionLlamadaForms = new FormGroup({
    gest_id: new FormControl(0, Validators.required),
    ges_id: new FormControl(0, Validators.required),
    serv_id: new FormControl(0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    pgs_id: new FormControl(0),
    calif_id: new FormControl(0, Validators.required),
    sco_id: new FormControl(0, Validators.required),
    prodserv_id: new FormControl(0, Validators.required),
    gest_id_gestor_asign: new FormControl(0, Validators.required),
    gest_estadoruc: new FormControl('', Validators.required),
    gest_nombrecomercial: new FormControl(''),
    gest_nombrereplegal: new FormControl(''),
    gest_cedulareplegal: new FormControl(''),
    gest_actividadeconomica: new FormControl(''),
    gest_tipoContribuyente: new FormControl(0),
    gest_contesta: new FormControl('', Validators.required),
    gest_cuentaCservicio: new FormControl('0', Validators.required),
    gest_servicioTid: new FormControl(0, Validators.required),
    gest_califica: new FormControl('', Validators.required),
    gest_volverallamar: new FormControl(false),
    gest_detalle: new FormControl('', Validators.required),
    est_id: new FormControl('', Validators.required),
    gest_tipo_gestion_id: new FormControl(1, Validators.required),
    gest_medi_cont_id: new FormControl(1, Validators.required),
    gest_llam_fecha_in: new FormControl(this.fechas.fecha()),
    gest_llam_fecha_up: new FormControl(this.fechas.fecha()),
    gest_llam_fecha_gestion: new FormControl(''),
    gest_llam_fecha_volverallamar: new FormControl(''),
    gest_hora_volver_llamar: new FormControl(''),
    gest_tipoplan: new FormControl('NINGUNO'),
    gest_llam_contactos: new FormControl('', Validators.required),
    gest_llam_correos: new FormControl(''),
    gest_num_consultas: new FormControl(''),
    gest_precio_tarifa: new FormControl(''),
    gest_esactivo: new FormControl(true),
    cli_con_id: new FormControl(0),
    correos: new FormArray([]),
    telefonos: new FormArray([]),
    editable: new FormControl(0)
  },
  {
    validators: [
      this.validar.validarVolverLlamar(),
    ]
  });

  GestionLlamadaFormsModal = new FormGroup(
    {
      gest_id: new FormControl(0),
      ges_id: new FormControl(0),
      serv_id: new FormControl(0),
      per_id: new FormControl(0),
      pgs_id: new FormControl(0),
      calif_id: new FormControl(0),
      sco_id: new FormControl(0),
      prodserv_id: new FormControl(0),
      planserv_id: new FormControl(0),
      gest_id_gestor_asign: new FormControl(0),
      gest_estadoruc: new FormControl(''),
      gest_nombrecomercial: new FormControl(''),
      gest_nombrereplegal: new FormControl(''),
      gest_cedulareplegal: new FormControl(''),
      gest_actividadeconomica: new FormControl(''),
      gest_tipoContribuyente: new FormControl(0),
      gest_contesta: new FormControl(''),
      gest_cuentaCservicio: new FormControl(''),
      gest_servicioTid: new FormControl(0),
      gest_califica: new FormControl(''),
      gest_volverallamar: new FormControl(false),
      gest_detalle: new FormControl(''),
      est_id: new FormControl(''),
      tipo_gestion_id: new FormControl(0),
      medio_contactado_id: new FormControl(0),
      gest_llam_fecha_in: new FormControl(this.fechas.fecha()),
      gest_llam_fecha_up: new FormControl(this.fechas.fecha()),
      gest_llam_fecha_gestion: new FormControl(''),
      gest_llam_fecha_volverallamar: new FormControl(''),
      gest_llam_contactos: new FormControl(''),
      gest_num_consultas: new FormControl(''),
      gest_precio_tarifa: new FormControl(''),
      gest_llam_correos: new FormControl(''),
      gest_esactivo: new FormControl(true),
      correos: new FormArray([]),
      telefonos: new FormArray([]),
      editable: new FormControl(0),
    }
  );

  /***************************************MODAL DE ACTIVIDAD ECONOMICA********************************************** */
  actividadEconomicaFormsModal = new FormGroup(
    {
      actEconomica: new FormControl(''),
    }
  );

  ResetactividadEconomicaForms() {
    this.actividadEconomicaFormsModal.reset({
      actEconomica: ''
    });
  }

  AbrirModalActividadEconomica(valor: any) {
    this.actividadEconomicaFormsModal.patchValue({
      actEconomica: valor.toString()
    });

    (<HTMLElement>document.getElementById('ModalActividadEconomica')).classList.add(
      'modal--show'
    );
  }

  CerrarModalActividadEconomica() {
    (<HTMLElement>(
      document.getElementById('ModalActividadEconomica')
    )).classList.remove('modal--show');
    this.ResetactividadEconomicaForms();
  }

  abrirExterno(url: string) {
    window.open(url, '_blank'); // nueva pestaña
  }

  /***********************************MODAL PERSONA********************************************************/
  tipoContribuyente: any[] = [
    { id: 1, name: 'SOCIEDAD', value: 1 },
    { id: 2, name: 'PERSONA NATURAL', value: 2 },
    { id: 3, name: 'OTROS', value: 3 },
  ];

  Genero: any[] = [
    { id: 1, name: 'Hombre', value: 'M' },
    { id: 2, name: 'Mujer', value: 'F' },
    { id: 3, name: 'No responder', value: '3' },
  ];

  EstadoCivil: any[] = [
    { id: 1, name: 'Soltero/a', value: '1' },
    { id: 2, name: 'Casado/a', value: '2' },
    { id: 3, name: 'Divorciado/a', value: '3' },
    { id: 4, name: 'Viudo/a', value: '4' },
    { id: 5, name: 'Union-Libre', value: '5' },
    { id: 6, name: 'No especificado', value: '6' },
  ];

  PersonaForms = new FormGroup({
    per_id: new FormControl(0, Validators.required),
    per_identificacion: new FormControl('', Validators.required),
    per_nombrecompleto: new FormControl('', Validators.required),
    per_fechanacimiento: new FormControl(this.fechas.fecha()),
    per_genero: new FormControl(''),
    per_idtipodeidentificacion: new FormControl(''),
    per_idestadocivil: new FormControl(''),
    per_esempresa: new FormControl(true),
    per_descripcion: new FormControl(''),
    per_fecha_act: new FormControl(this.fechas.fecha()),
    per_fecha_desact: new FormControl(this.fechas.fecha()),
    per_fecha_in: new FormControl(this.fechas.fecha()),
    per_fecha_mod: new FormControl(this.fechas.fecha()),
    per_estado: new FormControl(''),
    per_id_ultima_gestion: new FormControl(0),
    per_fecha_creacion: new FormControl(this.fechas.fecha()),
    per_esactivo: new FormControl(true),
    per_fallecido: new FormControl(true),
    infosri_nombrecomercial: new FormControl(''),
    infosri_actividadeconomica: new FormControl(''),
    infosri_nombrereplegal: new FormControl(''),
    infosri_cedulareplegal: new FormControl(''),
    infosri_estadoruc: new FormControl(''),
    infosri_tipocontribuyente: new FormControl(0),
    servicio: new FormControl(0),
    gestor: new FormControl(0)
  }
  ,
  {
    validators: [
      this.validar.ValidatorTipo_Identificacion(
        'per_identificacion',
        'per_idtipodeidentificacion'
      ),
    ],
  });

  ResetPersonaForms() {
    this.PersonaForms.reset({
      per_id: 0,
      per_identificacion: '',
      per_nombrecompleto: '',
      per_fechanacimiento: '',
      per_idtipodeidentificacion: '',
      per_genero: '',
      per_idestadocivil: '',
      per_descripcion: '',
      per_esempresa: true,
      per_fecha_act: this.fechas.fecha(),
      per_fecha_desact: this.fechas.fecha(),
      per_fecha_in: this.fechas.fecha(),
      per_fecha_mod: this.fechas.fecha(),
      per_estado: '',
      per_id_ultima_gestion: 0,
      per_fecha_creacion: '',
      per_esactivo: true,
      per_fallecido: true,
      infosri_nombrecomercial: '',
      infosri_actividadeconomica: '',
      infosri_nombrereplegal: '',
      infosri_cedulareplegal: '',
      infosri_estadoruc: '',
      infosri_tipocontribuyente: 0,
      servicio: 0,
      gestor: 0
    });
  }

  AbrirModalInsertPeople(identificacion: string, servicio: number, tipo: number) {
    this.PersonaForms.get('per_identificacion').patchValue(identificacion);
    this.PersonaForms.get('servicio').patchValue(servicio);
    this.PersonaForms.get('gestor').patchValue(Number(this.Usuario.ges_id));
    this.PersonaForms.get('per_idtipodeidentificacion').patchValue(tipo.toString());
    this.buscarTipoServicio(servicio)
    this.ListarServicioObjeto(this.idtipoServicio);


    (<HTMLElement>document.getElementById('ModalInsertPeople')).classList.add(
      'modal--show'
    );
  }

  CerrarModalInsertPeople() {
    (<HTMLElement>(
      document.getElementById('ModalInsertPeople')
    )).classList.remove('modal--show');
    this.ResetPersonaForms();
  }

  /********************************************************************************************************/
  ResetGestionLlamadaForms() {
    this.GestionLlamadaForms.reset({
      gest_id: 0,
      ges_id: 0,
      serv_id: 0,
      per_id: 0,
      pgs_id: 0,
      gest_id_gestor_asign: 0,
      gest_estadoruc: '',
      gest_nombrecomercial: '',
      gest_nombrereplegal: '',
      gest_cedulareplegal: '',
      gest_actividadeconomica: '',
      gest_tipoContribuyente: 0,
      gest_contesta: '',
      gest_califica: '',
      gest_volverallamar: false,
      gest_detalle: '',
      est_id: '',
      gest_tipo_gestion_id: 1,
      gest_medi_cont_id: 1,
      gest_llam_fecha_in: this.fechas.fecha(),
      gest_llam_fecha_up: this.fechas.fecha(),
      gest_llam_fecha_gestion: '',
      gest_llam_fecha_volverallamar: '',
      gest_hora_volver_llamar: '',
      gest_tipoplan: 'NINGUNO',
      gest_llam_contactos: '',
      gest_llam_correos: '',
      gest_num_consultas: '',
      gest_precio_tarifa: '',
      gest_esactivo: true,
      correos: [],
      telefonos: [],
      calif_id: 0,
      sco_id: 0,
      prodserv_id: 0,
      gest_cuentaCservicio: '0',
      gest_servicioTid: 0,
      cli_con_id: 0,
    });
    this.CamposVisuales.patchValue(0);
  }

  ResetGestionLlamadaFormsModal() {
    this.ListaEstado = [];
    this.GestionLlamadaFormsModal.reset({
      gest_id: 0,
      ges_id: 0,
      serv_id: 0,
      per_id: 0,
      pgs_id: 0,
      calif_id: 0,
      sco_id: 0,
      prodserv_id: 0,
      planserv_id: 0,
      gest_id_gestor_asign: 0,
      gest_estadoruc: '',
      gest_nombrecomercial: '',
      gest_nombrereplegal: '',
      gest_cedulareplegal: '',
      gest_actividadeconomica: '',
      gest_contesta: '',
      gest_califica: '',
      gest_volverallamar: false,
      gest_detalle: '',
      est_id: '',
      gest_llam_fecha_in: this.fechas.fecha(),
      gest_llam_fecha_up: this.fechas.fecha(),
      gest_llam_fecha_gestion: '',
      gest_llam_fecha_volverallamar: '',
      gest_llam_contactos: '',
      gest_llam_correos: '',
      gest_num_consultas: '',
      gest_precio_tarifa: '',
      gest_esactivo: true,
    });
    this.CamposVisuales.patchValue(0);
  }

  ResetGestionLlamadaFormsEspecificos() {
    this.GestionLlamadaForms.patchValue({
      gest_volverallamar: false,
      gest_llam_fecha_volverallamar: ''
    });
  }

  ResetGestionFormsLimpiar() {
    this.TituloFormulario = 'Gestionar';
    this.CamposVisuales.patchValue(0);
    //this.ListaEstado = [];
    this.GestionLlamadaForms.get('gest_cuentaCservicio')?.enable();
    this.GestionLlamadaForms.get('gest_servicioTid').enable();
    this.GestionLlamadaForms.get('gest_califica').enable();
    this.GestionLlamadaForms.get('calif_id').enable();
    this.GestionLlamadaForms.get('sco_id').enable();
    this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar').enable();
    this.GestionLlamadaForms.get('gest_tipo_gestion_id').enable();
    this.GestionLlamadaForms.get('gest_medi_cont_id').enable();
    this.GestionLlamadaForms.get('gest_tipoplan').enable();
    this.GestionLlamadaForms.get('prodserv_id').enable();
    this.ListarServicioObjeto2(this.tipoSe);
    this.GestionLlamadaForms.patchValue({
      gest_id: 0,
      gest_llam_contactos: '',
      gest_num_consultas: '',
      gest_precio_tarifa: '',
      gest_cuentaCservicio: '0',
      //gest_servicioTid: 0,
      calif_id: 0,
      sco_id: 0,
      prodserv_id: 0,
      gest_llam_correos: '',
      gest_llam_fecha_gestion: '',
      gest_detalle: '',
      gest_tipo_gestion_id: 1,
      gest_medi_cont_id: 1,
      gest_tipoplan: 'NINGUNO',
      gest_volverallamar: false,
      gest_contesta: '',
      gest_califica: '',
      gest_llam_fecha_volverallamar: '',
      editable: 0,
      gest_hora_volver_llamar: '',
    });
  }

  ResetGestionFormsNoContactado() {
    let tipo = 0;
    this.api
      .GetEst_Predeterminados(tipo)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'][0];
          if (datos.length == 0) {
            this.alerta.NoExistenDatos();
          } else {
            this.GestionLlamadaForms.patchValue({
              gest_id: 0,
              est_id: datos.est_id,
              gest_detalle: 'NO CONTESTA A LOS NÚMEROS REGISTRADOS'
            });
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

  VolverLlamarCheck() {
    this.GestionLlamadaForms.patchValue({
      gest_llam_fecha_volverallamar: ''
    });
  }

  UltimaGestion() {
    let filtro: FiltroGestion = {
      tipo: 11,
      identificacion: this.GestionLlamadaForms.get('per_id')?.value.toString()!,
      nombres_persona: this.GestionLlamadaForms.get('serv_id')?.value.toString()!,
      servicio: [0],
      gestor: Number(this.Usuario.ges_id),
      estado: 0,
      fecha_inicial: this.fechas.fecha(),
      fecha_final: this.fechas.fecha(),
      ultima_gestion: '1',
    };
    this.api
      .GetGestionFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          if (datos == null) {
            this.alerta.NoExistenDatos();
            if (this.banderaBotonGuradar === true) {
              this.ActDesControles(0);

            } else {
              this.ActDesControles(1);
            }
          } else {
            console.log(datos)
            this.CargarElementoUltGestion(datos, 0);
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

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.GestionLlamadaForms.get('gest_id')?.disable();
      this.GestionLlamadaForms.get('ges_id').disable();
      this.GestionLlamadaForms.get('serv_id').disable();
      this.GestionLlamadaForms.get('per_id').disable();
      this.GestionLlamadaForms.get('pgs_id').disable();
      this.GestionLlamadaForms.get('calif_id').disable();
      this.GestionLlamadaForms.get('sco_id').disable();
      this.GestionLlamadaForms.get('prodserv_id').disable();
      this.GestionLlamadaForms.get('gest_id_gestor_asign').disable();
      this.GestionLlamadaForms.get('gest_estadoruc').disable();
      this.GestionLlamadaForms.get('gest_nombrecomercial').disable();
      this.GestionLlamadaForms.get('gest_nombrereplegal').disable();
      this.GestionLlamadaForms.get('gest_cedulareplegal').disable();
      this.GestionLlamadaForms.get('gest_actividadeconomica').disable();
      this.GestionLlamadaForms.get('gest_contesta').disable();
      this.GestionLlamadaForms.get('gest_cuentaCservicio').disable();
      this.GestionLlamadaForms.get('gest_servicioTid').disable();
      this.GestionLlamadaForms.get('gest_califica').disable();
      this.GestionLlamadaForms.get('gest_volverallamar').disable();
      this.GestionLlamadaForms.get('gest_detalle').disable();
      this.GestionLlamadaForms.get('gest_tipoContribuyente').disable();
      this.GestionLlamadaForms.get('est_id').disable();
      this.GestionLlamadaForms.get('gest_tipo_gestion_id').disable();
      this.GestionLlamadaForms.get('gest_medi_cont_id').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_in').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_up').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_gestion').disable();
      this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar').disable();
      this.GestionLlamadaForms.get('gest_hora_volver_llamar').disable();
      this.GestionLlamadaForms.get('gest_llam_contactos').disable();
      this.GestionLlamadaForms.get('gest_llam_correos').disable();
      this.GestionLlamadaForms.get('gest_num_consultas').disable();
      this.GestionLlamadaForms.get('gest_precio_tarifa').disable();
      this.GestionLlamadaForms.get('gest_esactivo').disable();
      this.GestionLlamadaForms.get('cli_con_id').disable();
    }
    if (num === 1) {
      //activos
      this.BusquedaCedulaForms.get('per_identificacion')?.enable();
      this.GestionLlamadaForms.get('gest_id')?.enable();
      this.GestionLlamadaForms.get('ges_id').enable();
      this.GestionLlamadaForms.get('serv_id').enable();
      this.GestionLlamadaForms.get('per_id').enable();
      this.GestionLlamadaForms.get('pgs_id').enable();
      this.GestionLlamadaForms.get('gest_id_gestor_asign').enable();
      this.GestionLlamadaForms.get('gest_estadoruc').enable();
      this.GestionLlamadaForms.get('gest_nombrecomercial').enable();
      this.GestionLlamadaForms.get('gest_nombrereplegal').enable();
      this.GestionLlamadaForms.get('gest_cedulareplegal').enable();
      this.GestionLlamadaForms.get('gest_actividadeconomica').enable();
      this.GestionLlamadaForms.get('gest_contesta').enable();
      this.GestionLlamadaForms.get('gest_califica').enable();
      this.GestionLlamadaForms.get('cli_con_id').enable();
      this.GestionLlamadaForms.get('gest_volverallamar').enable();
      this.GestionLlamadaForms.get('gest_detalle').enable();
      this.GestionLlamadaForms.get('est_id').enable();
      this.GestionLlamadaForms.get('gest_tipo_gestion_id').enable();
      this.GestionLlamadaForms.get('gest_medi_cont_id').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_in').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_up').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_gestion').enable();
      this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar').enable();
      this.GestionLlamadaForms.get('gest_hora_volver_llamar').enable();
      this.GestionLlamadaForms.get('gest_contesta').enable();
      this.GestionLlamadaForms.get('gest_cuentaCservicio').enable();
      this.GestionLlamadaForms.get('gest_servicioTid').enable();
      this.GestionLlamadaForms.get('calif_id').enable();
      this.GestionLlamadaForms.get('sco_id').enable();
      this.GestionLlamadaForms.get('prodserv_id').enable();
      this.GestionLlamadaForms.get('gest_tipoContribuyente').enable();
      this.GestionLlamadaForms.get('gest_llam_contactos').enable();
      this.GestionLlamadaForms.get('gest_num_consultas').enable();
      this.GestionLlamadaForms.get('gest_precio_tarifa').enable();
      this.GestionLlamadaForms.get('gest_llam_correos').enable();
      this.GestionLlamadaForms.get('gest_esactivo').enable();

      this.InformacionForms.get('tipo_servicio').disable();
      this.InformacionForms.get('servicio').disable();
      this.InformacionForms.get('descripcion').disable();

      this.GestionLlamadaFormsModal.get('gest_id')?.disable();
      this.GestionLlamadaFormsModal.get('ges_id').disable();
      this.GestionLlamadaFormsModal.get('serv_id').disable();
      this.GestionLlamadaFormsModal.get('per_id').disable();
      this.GestionLlamadaFormsModal.get('pgs_id').disable();
      this.GestionLlamadaFormsModal.get('gest_id_gestor_asign').disable();
      this.GestionLlamadaFormsModal.get('gest_estadoruc').disable();
      this.GestionLlamadaFormsModal.get('gest_nombrecomercial').disable();
      this.GestionLlamadaFormsModal.get('gest_nombrereplegal').disable();
      this.GestionLlamadaFormsModal.get('gest_actividadeconomica').disable();

      this.GestionLlamadaFormsModal.get('gest_contesta').disable();
      this.GestionLlamadaFormsModal.get('gest_califica').disable();
      this.GestionLlamadaFormsModal.get('gest_volverallamar').disable();
      this.GestionLlamadaFormsModal.get('gest_detalle').disable();
      this.GestionLlamadaFormsModal.get('est_id').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_in').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_up').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_gestion').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_fecha_volverallamar').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_contactos').disable();
      this.GestionLlamadaFormsModal.get('gest_llam_correos').disable();
      this.GestionLlamadaFormsModal.get('gest_esactivo').disable();
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2);
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2);
    }
    if (num === 3) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    }
  }

  CerrarAgregarEditarElemento() {
    const currentUrl = this.router.url;
    let per = this.route.snapshot.paramMap.get('per');
    let serv = this.route.snapshot.paramMap.get('serv');
    let ges = this.route.snapshot.paramMap.get('ges');

    if (per && serv && ges || currentUrl.includes('nuevaGestion')) {
      this.router.navigate(['/inicio']);
    } else {
      this.EncerarComponentes();
      this.ListarElementos(1);
      this.router.navigate(['/inicio']);
      if (this.PaginaEstilo.trim() != '') {
        this.EncerarComponentes();
      } else {
        this.EncerarComponentes();
        this.ListarElementos(1);
      }
    }

  }

  PersonaConsultaForms = new FormGroup({
    per_identificacion: new FormControl(''),
    per_nombrecompleto: new FormControl(''),
  });

  ResetPersonaConsultaForms() {
    this.PersonaConsultaForms.reset({
      per_identificacion: '',
      per_nombrecompleto: ''
    });
  }

  // === NUEVO: catálogo de estados por modo ===
  private estadosOfertaOpcional = new Set<string>([
    'NO CONTESTA',
    'SIN GESTIONAR',
    'ENVIADO A GENERAR',
    'ACTUALIZAR DATOS',
    'VOLVER A LLAMAR'
  ]);

  private estadosOfertaObligatoria = new Set<string>([
    'SEGUIMIENTO',
    'NEGOCIACIÓN', 'NEGOCIACION',
  ]);

  // === Tus campos de oferta (ya los tienes); asegúrate de incluir gest_tipoplan:
  private camposOferta = [
    'gest_cuentaCservicio',
    'calif_id',
    'gest_tipo_gestion_id',
    'gest_servicioTid',
    'prodserv_id',
    'gest_tipoplan',
    //'planserv_id',
    'gest_llam_contactos',
    'gest_num_consultas',
    'gest_precio_tarifa'
  ];

  // === cacheo de validadores (ya lo tienes); lo reutilizamos
  private validadoresOriginales = new Map<string, any>();
  private cachearValidadoresOriginales() {
    if (this.validadoresOriginales.size > 0) return;
    for (const c of this.camposOferta) {
      const ctrl = this.GestionLlamadaForms.get(c);
      if (ctrl) this.validadoresOriginales.set(c, ctrl.validator);
    }
  }

  // === NUEVO: un solo método para aplicar modo
  private setCamposOfertaModo(modo: 'obligatorio' | 'opcional' | 'oculto') {
    this.cachearValidadoresOriginales();

    for (const c of this.camposOferta) {
      const ctrl = this.GestionLlamadaForms.get(c);
      if (!ctrl) continue;

      switch (modo) {
        case 'obligatorio':
          ctrl.enable({ emitEvent: false });
          ctrl.setValidators(this.validadoresOriginales.get(c) || null);
          break;

        case 'opcional':
          ctrl.enable({ emitEvent: false });
          ctrl.clearValidators();
          ctrl.setErrors(null);
          break;

        case 'oculto':
          ctrl.clearValidators();
          ctrl.setErrors(null);
          // Opcional: dejar valores en 0/'' para tu normalización
          // if (typeof ctrl.value === 'number') ctrl.setValue(0, { emitEvent: false });
          // else ctrl.setValue('', { emitEvent: false });
          ctrl.disable({ emitEvent: false });
          break;
      }

      ctrl.updateValueAndValidity({ emitEvent: false });
    }

    // Visibilidad (solo ocultamos completamente en "NO DESEA")
    this.visibleCamposGestion = (modo !== 'oculto');
  }

  SeleccionarControlesActivar() {
    setTimeout(() => {
      const respuesta = this.GestionLlamadaForms.get('est_id')?.value;
      this.buscarEstado(respuesta)
    });
  }

  // Reemplazo de aplicarVisibilidadPorEstado
  private aplicarVisibilidadPorEstado(desc: string) {
    if (desc === 'NO DESEA' || desc === 'NO CONTESTA' || desc === 'ACTUALIZAR DATOS') {
      this.setCamposOfertaModo('oculto');      // oculto + deshabilitado
      return;
    }

    if (this.estadosOfertaOpcional.has(desc)) {
      this.setCamposOfertaModo('opcional');    // visible + sin validadores
      return;
    }

    if (this.estadosOfertaObligatoria.has(desc)) {
      this.setCamposOfertaModo('obligatorio'); // visible + con validadores
      return;
    }

    // Fallback sensato: obligatorio
    this.setCamposOfertaModo('obligatorio');
  }

  estado!: any;
  v: number = 0;
  buscarEstado(valor: string) {
    this.ListaEstado = [];
    this.api.GetEstadoFracionadoFiltro(valor, 2)
      .pipe(
        map((tracks) => {
          this.estado = tracks['data'][0];

          if (this.estado.est_descripcion === 'NO DESEA' || this.estado.est_descripcion === 'NO CONTESTA'
            || this.estado.est_descripcion === 'ACTUALIZAR DATOS'
          ) {
            this.GestionLlamadaForms.get('gest_contesta')?.patchValue('0');
            this.GestionLlamadaForms.get('gest_califica')?.patchValue('0');

            this.GestionLlamadaForms.get('gest_volverallamar')?.patchValue(false);
            this.GestionLlamadaForms.get('gest_hora_volver_llamar')!.patchValue('');
            this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar')!.patchValue('');

          } else if (this.estado.est_descripcion === 'VOLVER A LLAMAR') {
            this.GestionLlamadaForms.get('gest_volverallamar')?.patchValue(true);
            this.horaPorDefecto();
            this.fechaPorDefecto();
            this.GestionLlamadaForms.get('gest_contesta')?.patchValue('1');
            this.GestionLlamadaForms.get('gest_califica')?.patchValue('1');
          } else {
            this.GestionLlamadaForms.get('gest_volverallamar')?.patchValue(false);
            this.GestionLlamadaForms.get('gest_hora_volver_llamar')!.patchValue('');
            this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar')!.patchValue('');
            this.GestionLlamadaForms.get('gest_contesta')?.patchValue('1');
            this.GestionLlamadaForms.get('gest_califica')?.patchValue('1');
          }

          // NUEVO: aplica modo según estado
          this.aplicarVisibilidadPorEstado(this.estado.est_descripcion);
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  GuardarObjeto(datos: any) {
    const minDate = new Date('1969-12-31').toISOString().split('T')[0];

    // Normalizaciones seguras (usa ?? para cuando el campo no venga en 'datos')
    datos.gest_volverallamar = (datos.gest_volverallamar ?? false).toString() === 'true' ? '1' : '0';
    datos.est_id = Number(datos.est_id);
    datos.calif_id = Number(datos.calif_id ?? 0);
    datos.sco_id = Number(datos.sco_id ?? 0);
    datos.prodserv_id = Number(datos.prodserv_id ?? 0);
    //datos.planserv_id = Number(datos.planserv_id ?? 0);
    datos.gest_servicioTid = Number(datos.gest_servicioTid ?? 0);
    datos.gest_tipoContribuyente = Number(datos.gest_tipoContribuyente ?? 0);
    datos.gest_cuentaCservicio = String(datos.gest_cuentaCservicio ?? '0');
    //datos.cli_con_id = datos.cli_con_id;
    datos.per_identificacion = this.PersonaInf.per_identificacion;
    datos.per_id = this.PersonaInf.per_id;
    datos.pgs_id = this.AsignacionInf.pgs_id;
    this.BuscarForms.get('servicio').patchValue(0);

    datos.gest_llam_fecha_volverallamar =
      datos.gest_llam_fecha_volverallamar == ''
        ? minDate
        : datos.gest_llam_fecha_volverallamar;
    datos.gest_llam_fecha_gestion = this.fechas.fechaActualCorta();
    datos.gest_esactivo = datos.gest_esactivo.toString() === 'true' ? '1' : '0';
    datos.gest_tipo_gestion_id = Number(datos.gest_tipo_gestion_id);
    datos.gest_medi_cont_id = Number(datos.gest_medi_cont_id);
    datos.gest_hora_volver_llamar =
      datos.gest_hora_volver_llamar == ''
        ? '00:00:00'
        : datos.gest_hora_volver_llamar + ':00';

    console.log(datos)

    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutGestionarLlamada(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              this.alerta.RegistroActualizado();
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
              this.ActDesControles(0);
              this.ActDesControles(2);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(0);
            this.ActDesControles(2);
            throw new Error(error);
          })
        )
      .subscribe();
    } else {
      this.api
        .PostGestionarLlamada(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarAgregarEditarElemento();
              this.TextoFiltro.patchValue('');
              console.log(this.TodasServicioList)
              this.alerta.RegistroAgregado();
            } else {
              if (exito === 5) {
                this.alerta.ErrorEnLaPeticion('Seleccione otro Estado de gestion, por que el seleccionado es inferior a la ultima gestion registrada.');
                this.ActDesControles(1);
              } else {
                this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
                this.ActDesControles(1);
              }
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            this.ActDesControles(1);
            throw new Error(error);
          })
        )
      .subscribe();
    }

  }

  GuardarObjetoPersona(datos: any) {
    const minDate = new Date('1969-12-31').toISOString().split('T')[0];
    if (this.esEmpresaSeleccionada) {
      datos.per_genero = '3';           // No responder
      datos.per_idestadocivil = '6';    // No especificado
      datos.per_fallecido = '2';        // Código especial
    } else {
      datos.per_genero = datos.per_genero[0];
      datos.per_idestadocivil = datos.per_idestadocivil[0];
      datos.per_fallecido = datos.per_fallecido.toString() === 'true' ? '1' : '0';
    }

    datos.per_fechanacimiento = datos.per_fechanacimiento == '' ? minDate : datos.per_fechanacimiento;
    datos.per_idtipodeidentificacion = Number(datos.per_idtipodeidentificacion);
    datos.per_fecha_creacion = datos.per_fecha_creacion == '' ? minDate : datos.per_fecha_creacion;
    datos.per_esactivo = datos.per_esactivo.toString() === 'true' ? '1' : '0';
    datos.per_esempresa = datos.per_esempresa.toString() === 'true' ? '1' : '0';
    console.log(datos)

    this.api
      .PostPersonaAuxiliar(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.ResetbusquedaForms();
            this.CerrarModalInsertPeople();
            this.alerta.RegistroAgregado();
            this.cargarInformacionRecient(tracks.data);
          }
          else {
            this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
          }
        }),
        catchError((error) => {
          this.alerta.ErrorEnLaOperacion();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  cargarInformacionRecient(datos: any) {
    const v: DataRoot = datos;
    this.ListaTelefonos = v.informacionExterna.telefonos;
    this.ListaDirecciones = v.informacionExterna.direcciones;
    this.ListaCorreos = v.informacionExterna.correos;
    this.PersonaInf = v.informacionInterna;
    this.AsignacionInf = v.informacionpsg;
    this.Persona = this.PersonaInf!.per_nombrecompleto;
    this.consultarServicioR(this.AsignacionInf.serv_id.toString(), (dato) => {
      this.InformacionForms.patchValue({
        tipo_servicio: dato.tippserv_nombre,
        servicio: dato.serv_nombre,
        descripcion: dato.serv_descripcion,
      });
    });

    this.GestionLlamadaForms.patchValue({
      gest_estadoruc: v.informacionSriInterno.infosri_estadoruc,
      gest_nombrecomercial: v.informacionSriInterno.infosri_nombrecomercial,
      gest_nombrereplegal: v.informacionSriInterno.infosri_nombrereplegal,
      gest_cedulareplegal: v.informacionSriInterno.infosri_cedulareplegal,
      gest_actividadeconomica: v.informacionSriInterno.infosri_actividadeconomica,
      gest_tipoContribuyente: v.informacionSriInterno.infosri_tipocontribuyente,
      ges_id: Number(this.Usuario.ges_id)
    });
    this.ActDesControles(1);
    this.GestionLlamadaForms.get('serv_id').patchValue(this.AsignacionInf.serv_id);
    this.GestionLlamadaForms.get('pgs_id').patchValue(this.AsignacionInf.pgs_id);
    this.GestionLlamadaForms.get('gest_id_gestor_asign').patchValue(v.informacionpsg.ges_idasignado);
    this.ServiciosGestor();
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  CargarElemento(datos: any, num: number) {

    this.GestionLlamadaForms.patchValue({
      gest_id: 0,
      ges_id: datos.ges_id,
      serv_id: datos.serv_id,
      per_id: datos.per_id,
      pgs_id: datos.pgs_id,
      gest_id_gestor_asign: datos.gest_id_gestor_asign,
      calif_id: datos.calif_id,
      sco_id: datos.sco_id,
      prodserv_id: datos.prodserv_id,
      gest_servicioTid: datos.gest_servicioTid,
      gest_cuentaCservicio: datos.gest_cuentaCservicio,
      gest_estadoruc: datos.gest_estadoruc,
      gest_nombrecomercial: datos.gest_nombrecomercial,
      gest_nombrereplegal: datos.gest_nombrereplegal,
      gest_actividadeconomica: datos.gest_actividadeconomica,
      gest_contesta: datos.gest_contesta,
      gest_califica: datos.gest_califica,
      gest_volverallamar: datos.gest_volverallamar == '1' ? true : false,
      gest_detalle: datos.gest_detalle,
      est_id: datos.est_id,
      gest_llam_fecha_in: this.fechas.fechaFormato(datos.gest_llam_fecha_in),
      gest_llam_fecha_up: this.fechas.fechaFormato(datos.gest_llam_fecha_up),
      gest_llam_fecha_gestion: datos.gest_llam_fecha_gestion == null ? '' : '',
      gest_llam_fecha_volverallamar: datos.gest_llam_fecha_volverallamar == '0'
        ? '' : this.fechas.fechaCortaFormato(datos.gest_llam_fecha_volverallamar),
      gest_llam_contactos: datos.gest_llam_contactos,
      gest_llam_correos: datos.gest_llam_correos,
      gest_num_consultas: datos.gest_num_consultas,
      gest_precio_tarifa: datos.gest_precio_tarifa,
      gest_esactivo: datos.gest_esactivo == '1' ? true : false
    });

    this.ListarEstado();
    this.ListarServicioT();
    this.ListarCalificador();
    this.ListarProductoServicio();

    const califId = datos.calif_id;
    this.ListarScores(califId).add(() => {
      this.ListarScores(califId);
    });

    const prodservId = datos.prodserv_id;
    this.ListarPlan(prodservId).add(() => {
      this.ListarPlan(prodservId);
    });

    this.TituloFormulario = 'Gestionar';

    this.GestionLlamadaFormsModal.patchValue({
      gest_id: 0,
      ges_id: datos.ges_id,
      serv_id: datos.serv_id,
      per_id: datos.per_id,
      pgs_id: datos.pgs_id,
      gest_id_gestor_asign: datos.gest_id_gestor_asign,
      gest_estadoruc: datos.gest_estadoruc,
      gest_nombrecomercial: datos.gest_nombrecomercial,
      gest_nombrereplegal: datos.gest_nombrereplegal,
      gest_actividadeconomica: datos.gest_actividadeconomica,
      gest_contesta: datos.gest_contesta,
      gest_califica: datos.gest_califica,
      gest_volverallamar: datos.gest_volverallamar == '1' ? true : false,
      gest_detalle: datos.gest_detalle,
      est_id: datos.est_id,
      gest_llam_fecha_in: this.fechas.fechaFormato(datos.gest_llam_fecha_in),
      gest_llam_fecha_up: this.fechas.fechaFormato(datos.gest_llam_fecha_up),
      gest_llam_fecha_gestion: datos.gest_llam_fecha_gestion == null ? '' : '',
      gest_llam_fecha_volverallamar: datos.gest_llam_fecha_volverallamar == '0'
        ? '' : this.fechas.fechaCortaFormato(datos.gest_llam_fecha_volverallamar),
      gest_llam_contactos: datos.gest_llam_contactos,
      gest_llam_correos: datos.gest_llam_correos,
      gest_esactivo: datos.gest_esactivo == '1' ? true : false
    });

  }

  CargarElementoUltGestion(datos: any, num: number) {

    this.origenAccion = 'UltimaGestion';
    this.GestionLlamadaForms.patchValue({
      gest_id: 0,
      ges_id: datos.ges_id ?? 0,
      serv_id: datos.serv_id ?? 0,
      per_id: datos.per_id ?? 0,
      pgs_id: datos.pgs_id ?? 0,
      gest_id_gestor_asign: datos.gest_id_gestor_asign ?? 0,
      calif_id: datos.calif_id ?? 0,
      sco_id: datos.sco_id ?? 0,
      prodserv_id: datos.prodserv_id ?? 0,
      gest_servicioTid: datos.gest_servicioTid ?? 0,
      gest_cuentaCservicio: datos.gest_cuentaCservicio ?? 0,
      gest_estadoruc: datos.gest_estadoruc ?? '',
      gest_nombrecomercial: datos.gest_nombrecomercial ?? '',
      gest_nombrereplegal: datos.gest_nombrereplegal ?? '',
      gest_actividadeconomica: datos.gest_actividadeconomica ?? '',
      gest_contesta: datos.gest_contesta ?? '',
      gest_califica: datos.gest_califica ?? '',
      gest_volverallamar: datos.gest_volverallamar == '1' ? true : false,
      gest_detalle: datos.gest_detalle ?? '',
      gest_llam_fecha_in: this.fechas.fechaFormato(datos.gest_llam_fecha_in),
      gest_llam_fecha_up: this.fechas.fechaFormato(datos.gest_llam_fecha_up),
      gest_llam_fecha_gestion: datos.gest_llam_fecha_gestion == null ? '' : '',

      gest_llam_fecha_volverallamar: datos.gest_llam_fecha_volverallamar == '0'
        ? '' : this.fechas.fechaCortaFormato(datos.gest_llam_fecha_volverallamar),
      gest_llam_contactos: datos.gest_llam_contactos ?? '',
      gest_llam_correos: datos.gest_llam_correos ?? '',
      gest_num_consultas: datos.gest_num_consultas ?? '',
      gest_precio_tarifa: datos.gest_precio_tarifa ?? '',
      gest_esactivo: datos.gest_esactivo == '1' ? true : false,
      //est_id: datos.est_id ?? this.ListarServicioObjeto2(this.tipoSe),
      est_id: datos.est_id ?? '',
      cli_con_id: datos.cli_con_id ?? 0,
      gest_tipo_gestion_id: datos.gest_tipo_gestion_id ?? 1,
      gest_medi_cont_id: datos.gest_medi_cont_id ?? 1,
      gest_tipoplan: datos.gest_tipoplan ?? 'NINGUNO',
      gest_hora_volver_llamar: datos.gest_hora_volver_llamar ?? '',
    });
    console.log(this.GestionLlamadaForms.value);

    this.buscarTipoServicio(datos.serv_id);
    this.ListarServicioObjeto(this.idtipoServicio);
    const servicioId = datos.gest_servicioTid ?? 0;
    this.ListarProducto(servicioId);
    const prodservId = datos.prodserv_id ?? 0;
    this.ListarPlan(prodservId);
    this.GestionLlamadaForms.get('gest_servicioTid').patchValue(servicioId);
    this.GestionLlamadaForms.get('prodserv_id').patchValue(prodservId);
  
    console.log(this.InformacionForms.get('idTipoServico')?.value);

    if (this.banderaBotonGuradar === true) {
      this.ActDesControles(0);

    } else {
      this.ActDesControles(1);
    }

    const existe = this.ListaEstadosRecuperadosAutomatico.some(e => e.ests_id === datos.est_id);

    if (existe) {

    } else {
      this.volverALlamarEstadosContrato();
    }

    if (datos.gest_llam_contactos) {
      const numerosSeleccionados = datos.gest_llam_contactos.split(',').map((n: string) => n.trim());
      this.ListaTelefonos.forEach(t => {
        t.selected = numerosSeleccionados.includes(t.telf_numero);
      });
    }

    if (datos.gest_llam_correos) {
      const correosSeleccionados = datos.gest_llam_correos.split(',').map((c: string) => c.trim());
      this.ListaCorreos.forEach(c => {
        c.selected = correosSeleccionados.includes(c.cor_mail);
      });
    }

    if (this.ListaTelefonos?.length) this.ActualizarTelefonosSeleccionados();
    if (this.ListaCorreos?.length) this.ActualizarCorreosSeleccionados();

    this.ListarEstado();

    this.ListarCalificador();
    const califId = datos.calif_id ?? 0;

    this.ListarScores(califId).add(() => {
      this.ListarScores(califId);
    });

    this.GestionLlamadaForms.get('gest_servicioTid').patchValue(servicioId);
    this.GestionLlamadaForms.get('prodserv_id').patchValue(prodservId ?? 0);

    this.configurarEstadosVisibles();

    // 2) Dispara la lógica de visibilidad según el estado cargado
    const estId = this.GestionLlamadaForms.get('est_id')?.value;
    if (estId) {
      this.buscarEstado(estId.toString());
    }

    this.TituloFormulario = 'Gestionar';
  }

  ResetSeleccionadosCheckBox() {
    this.ListaTelefonos.forEach(t => t.selected = false);
    this.ListaCorreos.forEach(c => c.selected = false);
    this.GestionLlamadaForms.get('gest_llam_contactos')?.setValue('');
    this.GestionLlamadaForms.get('gest_llam_correos')?.setValue('');
  }

  // ****************************************** INFORMACION DEL CLIENTE (PERSONA)  *****************************************************************
  PersonaInf: PersonaI | null = null;
  EstadoInf!: EstadoI | null;
  ServicioInf!: ServicioI | null;
  TipoVistaInfPersona: number = 0;
  AsignacionInf!: Persona_Gestor_ServicioI | null;

  InformacionForms = new FormGroup(
    {
      tipo_servicio: new FormControl(''),
      servicio: new FormControl(''),
      descripcion: new FormControl(''),
      idTipoServico: new FormControl(0)
    }
  );

  ResetInformacionForms() {
    this.InformacionForms.reset({
      tipo_servicio: '',
      servicio: '',
      descripcion: '',
    });
  }

  private setPestanaActivaPorDatos(): void {
    if ((this.ListaTelefonos?.length ?? 0) > 0) {
      this.PestanaActiva = 'telefonos';
    } else if ((this.ListaCorreos?.length ?? 0) > 0) {
      this.PestanaActiva = 'correos';
    } else if ((this.ListaDirecciones?.length ?? 0) > 0) {
      this.PestanaActiva = 'direcciones';
    } else {
      // Si no hay nada, déjala como está o pon una por defecto
      this.PestanaActiva = 'telefonos';
    }
  }

  tipoSe: number = 0;

  BuscarInfPersona(dato: any, tipo: number) {
    console.log(dato)
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    this.TipoVistaInfPersona = tipo;
    this.TituloFormulario = 'Gestionar';

    this.ActDesControles(1);
    let filtro: GestionarPropio = {
      tipo: 0,
      identificacion: (dato.identificacion == '' ? '0' : dato.identificacion)!,
      servicio: dato.serv_id,
    };

    this.api
      .GetGestionarFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
          } else {
            this.PersonaInf = datos.persona;
            this.Persona = this.PersonaInf!.per_nombrecompleto;
            this.AsignacionInf = datos.asignacion;
            this.GestionLlamadaForms.patchValue({
              per_id: datos.persona.per_id,
              serv_id: datos.asignacion.serv_id,
              pgs_id: datos.asignacion.pgs_id,
              ges_id: datos.asignacion.ges_idasignado,
              gest_id_gestor_asign: datos.asignacion.ges_idasignado
            });
            console.log(JSON.stringify(datos.asignacion.tipo_servicio, null, 2));        // como JSON bonito
            console.log(datos.asignacion.tipo_servicio.idtipo)
            this.bApi(this.PersonaInf.per_identificacion);
            this.InformacionForms.patchValue({
              tipo_servicio: datos.asignacion.tipo_servicio.nombre,
              servicio: datos.asignacion.servicio,
              descripcion: datos.asignacion.descripcion,
              idTipoServico: datos.asignacion.tipo_servicio.idtipo
            });
            this.tipoSe = datos.asignacion.tipo_servicio.idtipo;
            this.ListarServicioObjeto(this.tipoSe);
            this.BuscarComplementos(filtro);
            this.buscarSriInformacion(this.PersonaInf!.per_identificacion, 1);
            this.BuscarInfAdicional(5);
            this.obtenerTipoServicio(this.AsignacionInf.serv_id);
            if (this.Usuario.ges_id === this.AsignacionInf.ges_idasignado || this.Usuario.ges_rol === "SUPERVISOR") {
              this.banderaBotonGuradar = false;
              this.ActDesControles(1);

            } else {
              this.banderaBotonGuradar = true;
              this.ActDesControles(0);
            }

          }

          CargandoLoad.classList.remove('modal--show');
        }),
        catchError((error) => {
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BuscarInfPersona2(dato: any, tipo: number) {
    console.log(dato)
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    this.TipoVistaInfPersona = tipo;
    this.TituloFormulario = 'Gestionar';

    this.ActDesControles(1);
    let filtro: GestionarPropio = {
      tipo: 0,
      identificacion: (dato.identificacion == '' ? '0' : dato.identificacion)!,
      servicio: dato.serv_id,
    };

    this.api
      .GetGestionarFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
          } else {
            this.PersonaInf = datos.persona;
            this.Persona = this.PersonaInf!.per_nombrecompleto;
            this.AsignacionInf = datos.asignacion;
            this.GestionLlamadaForms.patchValue({
              per_id: datos.persona.per_id,
              serv_id: datos.asignacion.serv_id,
              pgs_id: datos.asignacion.pgs_id,
              ges_id: datos.asignacion.ges_idasignado,
              gest_id_gestor_asign: datos.asignacion.ges_idasignado
            });
            console.log(JSON.stringify(datos.asignacion.tipo_servicio, null, 2));
            console.log(datos.asignacion.tipo_servicio.idtipo)
            this.bApi(this.PersonaInf.per_identificacion);
            this.InformacionForms.patchValue({
              tipo_servicio: datos.asignacion.tipo_servicio.nombre,
              servicio: datos.asignacion.servicio,
              descripcion: datos.asignacion.descripcion,
              idTipoServico: datos.asignacion.tipo_servicio.idtipo
            });
            this.tipoSe = datos.asignacion.tipo_servicio.idtipo;
            this.ListarServicioObjeto2(this.tipoSe);
            this.BuscarComplementos(filtro);
            this.buscarSriInformacion(this.PersonaInf!.per_identificacion, 1);
            this.BuscarInfAdicional(5);
            this.obtenerTipoServicio(this.AsignacionInf.serv_id);
            if (this.Usuario.ges_id === this.AsignacionInf.ges_idasignado || this.Usuario.ges_rol === "SUPERVISOR") {
              this.banderaBotonGuradar = false;
              this.ActDesControles(1);

            } else {
              this.banderaBotonGuradar = true;
              this.ActDesControles(0);
            }

          }

          CargandoLoad.classList.remove('modal--show');
        }),
        catchError((error) => {
          CargandoLoad.classList.remove('modal--show');
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  volverALlamarEstados() {
    this.Estados.ListarElementos(0, 0)
      .pipe(
        map((resp: any) => {
          this.ListaEstadosRecuperados = resp;
        })
      )
    .subscribe();
  }

  volverALlamarEstadosContrato() {
    this.Estados.ListarElementos(0, 0)
      .pipe(
        map((resp: any) => {
          this.ListaEstadosRecuperadosAutomatico = resp;
        })
      )
    .subscribe();
  }

  tipoS: number;
  obtenerTipoServicio(servicio: number) {
    this.api.GetServicioFracionadoFiltro(servicio.toString(), 5)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
          } else {
            this.tipoS = tracks['data'][0].tippserv_id;
            this.TodasServicioList = this.TodasServicioList.filter(item => item.tippserv_id === this.tipoS);
          }
        }),
        catchError((error) => {
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  BuscarComplementos(dato: any) {
    (dato.tipo = 1),
      this.api
      .GetGestionarFracionadoFiltro(dato)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos) {
            this.alerta.NoExistenDatos();
          } else {
            this.ListaDirecciones = datos.direcciones;
            //this.ListaPersonaGestorServicio = datos.asignaciones
            const contactos = this.GestionLlamadaForms.get('gest_llam_contactos')?.value?.split(',').map((x: string) => x.trim()) || [];
            const correos = this.GestionLlamadaForms.get('gest_llam_correos')?.value?.split(',').map((x: string) => x.trim()) || [];

            this.ListaCorreos = datos.correos.map((correo: any) => ({
              ...correo,
              selected: correos.includes(correo.cor_mail)
            }));

            this.ListaTelefonos = (datos.telefonos ?? []).map((t: any) => ({
              ...t,
              telf_estado: t.telf_estado == null
                ? null
                : String(t.telf_estado).trim().toUpperCase(),   // ← igual que el catálogo
              telf_predeterminado:
                (t.telf_predeterminado === 1 || t.telf_predeterminado === '1' || t.telf_predeterminado === true) ? 1 : 0,
              selected: contactos.includes(String(t.telf_numero ?? '').trim())
            }));

            // this.ListaTelefonos = datos.telefonos.map((telefono: any) => ({
            //   ...telefono,
            //   selected: contactos.includes(telefono.telf_numero)
            // }));

            this.MostrarContactos =
              (this.ListaCorreos?.length ?? 0) > 0 ||
              (this.ListaTelefonos?.length ?? 0) > 0 ||
              (this.ListaDirecciones?.length ?? 0) > 0;

            this.setPestanaActivaPorDatos();
            this.ActualizarTelefonosSeleccionados();
            this.ActualizarCorreosSeleccionados();
          }
        }),
        catchError((error) => {
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  /*****Variabel sriRecuperado* */
  infApi?: { razonSocial: string; establecimientos: number };
  bApi(valor:string)
  {
    this.api
      .GetBusquedaApi(valor)
      .pipe(
        map((tracks) => {
          console.log(tracks?.data);
      const infoRuc = tracks?.data?.InformacionRuc?.[0];
      const establecimientos = tracks?.data?.Establecimientos ?? [];
      const abiertos = establecimientos.filter((e: any) =>
        String(e?.EstadoEstablecimiento ?? '')
          .trim()
          .toUpperCase() === 'ABIERTO'
      ).length;
      console.log(abiertos)
        this.infApi = {
        razonSocial: infoRuc?.RazonSocial ?? '',
        establecimientos:abiertos,
      };
      console.log(this.infApi);
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  infRsri!: any;
  buscarSriInformacion(valor: string, tipo: number) {
    this.api
      .GetInformacionRUCFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.infRsri = tracks['data'][0];
          console.log(this.infRsri);
          this.razon=this.infRsri.infosri_nombrecomercial;
          this.GestionLlamadaForms.patchValue({
            gest_estadoruc: this.infRsri.infosri_estadoruc,
            gest_nombrecomercial: this.infRsri.infosri_nombrecomercial,
            gest_nombrereplegal: this.infRsri.infosri_nombrereplegal,
            gest_cedulareplegal: this.infRsri.infosri_cedulareplegal,
            gest_actividadeconomica: this.infRsri.infosri_actividadeconomica,
            gest_tipoContribuyente: this.infRsri.infosri_tipocontribuyente
          });
          if (this.infRsri === null || this.infRsri === undefined) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {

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

  // ****************************************** INFORMACION ADICIONAL DEL CLIENTE (PERSONA)  *****************************************************************
  ListaCorreos: any[] = [];
  ListaDirecciones: any[] = [];
  ListaTelefonos: any[] = [];
  ListaPersonaGestorServicio: any[] = [];

  BuscarInfAdicional(tipo: number) {
    let filtro: GestionarPropio = {
      tipo: tipo,
      identificacion: (this.PersonaInf!.per_identificacion == ''
        ? '0'
        : this.PersonaInf!.per_identificacion)!,
      servicio: (this.AsignacionInf!.pgs_id == 0
        ? 0
        : this.AsignacionInf!.pgs_id)!,
    };
    this.api
      .GetGestionarFracionadoFiltro(filtro)
      .pipe(
        map((tracks) => {
          const datos = tracks['data'];
          if (!datos || datos.length == 0) {
            //this.alerta.MensajePersonalizado('Gestiones Anteriores', 'No tiene gestiones anteriores', 2);
            if (tipo == 5) {
              (<HTMLElement>(
                document.getElementById('ModalGestionesAnteriores')
              )).classList.remove('modal--show');
            }
          } else {
            if (tipo == 2) {
              //this.ListaCorreos = datos;
              const seleccionadosAntes = this.ListaCorreos
                .filter(c => c.selected)
                .map(c => c.cor_id);

              this.ListaCorreos = datos.map((correo: any) => ({
                ...correo,
                selected: seleccionadosAntes.includes(correo.cor_id)
              }));
            }
            if (tipo == 3) {
              this.ListaDirecciones = datos;
            }
            if (tipo == 4) {
              //this.ListaTelefonos = datos;
              const seleccionadosAntes = this.ListaTelefonos
                .filter(t => t.selected)
                .map(t => t.telf_id);

              this.ListaTelefonos = datos.map((telefono: any) => ({
                ...telefono,
                selected: seleccionadosAntes.includes(telefono.telf_id)
              }));
            }
            if (tipo == 5) {
              this.ListaGestionesAnt = datos;
            }
          }
        }),
        catchError((error) => {
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  // ****************************************** LLAMADA A METODOS PARA LA GESTION *****************************************************************
  CamposVisuales = new FormControl<number>(0);

  // ****************************************** BUSQUEDA IDENTIFICACION *****************************************************************
  PersonaCedula = new FormControl({ value: 0, disabled: false }, Validators.required);

  BusquedaCedulaForms = new FormGroup({
    per_identificacion: new FormControl('', Validators.required)
  });

  ResetBusquedaCedulaForms() {
    this.BusquedaCedulaForms.reset({
      per_identificacion: '',
    });
  }

  // ****************************************** MODAL AGREGAR CORREOS *****************************************************************
  TituloFormularioAgregarCorreos = '';
  CorreosForms = new FormGroup({
    cor_id: new FormControl(0, Validators.required),
    corr_tip_id: new FormControl('', Validators.required),
    per_id: new FormControl(0, Validators.required),
    cor_mail: new FormControl('', Validators.required),
    cor_descripcion: new FormControl(''),
    cor_predeterminado: new FormControl(true),
    cor_fecha_mod: new FormControl(this.fechas.fecha()),
    cor_esactivo: new FormControl(true),
    cor_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetCorreosForms() {
    this.CorreosForms.reset({
      cor_id: 0,
      corr_tip_id: '',
      per_id: 0,
      cor_mail: '',
      cor_descripcion: '',
      cor_predeterminado: true,
      cor_fecha_mod: this.fechas.fecha(),
      cor_esactivo: true,
      cor_origendatos: 'Gestion_Equifax',
    });
  }

  TipoCorreoList: Tipo_CorreoI[] = [];

  ListarTipoCorreos() {
    this.api
      .GetTipo_CorreoFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.TipoCorreoList = tracks['data'];
        })
      )
    .subscribe();
  }

  GuardarObjetoCorreo(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.corr_tip_id = Number(datos.corr_tip_id);
    //datos.cor_predeterminado = datos.cor_predeterminado.toString() === 'true' ? '1' : '0';
    //datos.cor_esactivo = datos.cor_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormularioAgregarCorreos === 'Editar') {
      datos.cor_origendatos =
        datos.cor_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutCorreo(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              //this.CerrarModalAgregarCorreos();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(2);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    } else {
      datos.cor_origendatos =
        'Gestion_Equifax IN/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PostCorreo(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              //this.CerrarModalAgregarCorreos();
              this.alerta.RegistroAgregado();
              //this.BuscarInfAdicional(2);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  GuardarObjetoCorreoEditar(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.corr_tip_id = Number(datos.corr_tip_id);
    datos.cor_predeterminado = datos.cor_predeterminado.toString() === 'true' ? '1' : '0';
    datos.cor_esactivo = datos.cor_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormularioAgregarCorreos === 'Editar') {
      datos.cor_origendatos =
        datos.cor_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutCorreo(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarCorreos();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(2);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  AbrirModalAgregarCorreos(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarCorreos = 'Agregar';
    } else {
      this.TituloFormularioAgregarCorreos = 'Editar';
    }

    this.CorreosForms.patchValue({
      per_id: this.PersonaInf?.per_id,
    });

    this.PersonaConsultaForms.patchValue({
      per_identificacion: this.PersonaInf.per_identificacion,
      per_nombrecompleto: this.PersonaInf.per_nombrecompleto
    });

    (<HTMLElement>document.getElementById('ModalAgregarCorreos')).classList.add(
      'modal--show'
    );
  }

  CerrarModalAgregarCorreos() {
    (<HTMLElement>(
      document.getElementById('ModalAgregarCorreos')
    )).classList.remove('modal--show');
    this.TituloFormularioAgregarCorreos = '';
    this.ResetCorreosForms();
  }

  CargarElementoAgregarCorreos(datos: any) {
    this.CorreosForms.patchValue({
      cor_id: datos.cor_id,
      corr_tip_id: datos.corr_tip_id,
      per_id: datos.per_id,
      cor_mail: datos.cor_mail,
      cor_descripcion: datos.cor_descripcion,
      cor_predeterminado: datos.cor_predeterminado === '1' ? true : false,
      cor_fecha_mod: this.fechas.fechaFormato(datos.cor_fecha_mod),
      cor_esactivo: datos.cor_esactivo === '1' ? true : false,
      cor_origendatos: datos.cor_origendatos
    });
    this.ListarTipoCorreos();
    this.AbrirModalAgregarCorreos(1);
  }

  EliminarElementoCorreos(elemento: CorreoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.cor_esactivo = '3';
        this.api.PutCorreo(elemento).subscribe((x) => {
          //this.BuscarInfAdicional(2);
          this.MostrarContactos = true;
          this.BuscarComplementos({
            tipo: 1,
            identificacion: this.PersonaInf.per_identificacion,
            servicio: this.AsignacionInf.pgs_id
          });
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  // ****************************************** MODAL AGREGAR DIRECCIONES *****************************************************************
  TituloFormularioAgregarDirecciones = '';
  DireccionesForms = new FormGroup({
    dir_id: new FormControl(0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    dir_tip_id: new FormControl('', Validators.required),
    dir_completa: new FormControl('', Validators.required),
    dir_calle_principal: new FormControl(''),
    dir_calle_secundaria: new FormControl(''),
    dir_referencia: new FormControl(''),
    pais_id: new FormControl('', Validators.required),
    pro_id: new FormControl('', Validators.required),
    cant_id: new FormControl('', Validators.required),
    parr_id: new FormControl('', Validators.required),
    dir_observacion: new FormControl(''),
    dir_fecha_up: new FormControl(this.fechas.fecha()),
    dir_esactivo: new FormControl(true),
    dir_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetDireccionesForms() {
    this.DireccionesForms.reset({
      dir_id: 0,
      per_id: 0,
      dir_tip_id: '',
      dir_completa: '',
      dir_calle_principal: '',
      dir_calle_secundaria: '',
      dir_referencia: '',
      pais_id: '',
      pro_id: '',
      cant_id: '',
      parr_id: '',
      dir_observacion: '',
      dir_fecha_up: this.fechas.fecha(),
      dir_esactivo: true,
      dir_origendatos: 'Gestion_Equifax',
    });
  }

  TipoDireccionList: Tipo_DireccionI[] = [];

  ListarTipoDirecciones() {
    this.api
      .GetTipo_DireccionFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.TipoDireccionList = tracks['data'];
        })
      )
    .subscribe();
  }

  AbrirModalAgregarDirecciones(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarDirecciones = 'Agregar';
    } else {
      this.TituloFormularioAgregarDirecciones = 'Editar';
    }

    this.DireccionesForms.patchValue({
      per_id: this.PersonaInf?.per_id,
    });

    this.PersonaConsultaForms.patchValue({
      per_identificacion: this.PersonaInf.per_identificacion,
      per_nombrecompleto: this.PersonaInf.per_nombrecompleto
    });

    (<HTMLElement>(
      document.getElementById('ModalAgregarDireccion')
    )).classList.add('modal--show');
  }

  CerrarModalAgregarDirecciones() {
    (<HTMLElement>(
      document.getElementById('ModalAgregarDireccion')
    )).classList.remove('modal--show');
    this.TituloFormularioAgregarDirecciones = '';
    this.ResetDireccionesForms();
  }

  GuardarObjetoDirecciones(datos: any) {
    datos.dir_tip_id = Number(datos.dir_tip_id);
    datos.per_id = Number(datos.per_id);
    datos.pais_id = Number(datos.pais_id);
    datos.pro_id = Number(datos.pro_id);
    datos.cant_id = Number(datos.cant_id);
    datos.parr_id = Number(datos.parr_id);
    //datos.dir_esactivo = datos.dir_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormularioAgregarDirecciones === 'Editar') {
      datos.dir_origendatos =
        datos.dir_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarDirecciones();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(3);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    } else {
      datos.dir_origendatos =
        'Gestion_Equifax IN/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PostDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarDirecciones();
              this.alerta.RegistroAgregado();
              //this.BuscarInfAdicional(3);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  GuardarObjetoDireccionesEditar(datos: any) {
    datos.dir_tip_id = Number(datos.dir_tip_id);
    datos.per_id = Number(datos.per_id);
    datos.pais_id = Number(datos.pais_id);
    datos.pro_id = Number(datos.pro_id);
    datos.cant_id = Number(datos.cant_id);
    datos.parr_id = Number(datos.parr_id);
    datos.dir_esactivo = datos.dir_esactivo.toString() === 'true' ? '1' : '0';

    if (this.TituloFormularioAgregarDirecciones === 'Editar') {
      datos.dir_origendatos =
        datos.dir_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutDirecciones(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarDirecciones();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(3);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  CargarElementoAgregarDirecciones(datos: any, num: number) {
    this.DireccionesForms.patchValue({
      dir_id: datos.dir_id,
      per_id: datos.per_id,
      dir_tip_id: datos.dir_tip_id,
      dir_completa: datos.dir_completa,
      dir_calle_principal: datos.dir_calle_principal,
      dir_calle_secundaria: datos.dir_calle_secundaria,
      dir_referencia: datos.dir_referencia,
      pais_id: datos.pais_id,
      pro_id: datos.pro_id,
      cant_id: datos.cant_id,
      parr_id: datos.parr_id,
      dir_observacion: datos.dir_observacion,
      dir_fecha_up: this.fechas.fechaFormato(datos.dir_fecha_up),
      dir_esactivo: datos.dir_esactivo === '1' ? true : false,
      dir_origendatos: datos.dir_origendatos,
    });
    if (num != 1) {
      this.ListarProvincia(datos.pro_id);
      this.ListarCanton(datos.cant_id);
      this.ListarParroquia(datos.parr_id);
    }
    this.ListarPais();
    this.ListarTipoDirecciones();
    this.AbrirModalAgregarDirecciones(num);
  }

  EliminarElementoDirecciones(elemento: DireccionI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.dir_esactivo = '3';
        this.api.PutDirecciones(elemento).subscribe((x) => {
          //this.BuscarInfAdicional(3);
          this.MostrarContactos = true;
          this.BuscarComplementos({
            tipo: 1,
            identificacion: this.PersonaInf.per_identificacion,
            servicio: this.AsignacionInf.pgs_id
          });
          this.alerta.RegistroEliminado();
        });
      }
    });
  }


  // ****************************************** MODAL AGREGAR TELEFONOS *****************************************************************
  TituloFormularioAgregarTelefonos = '';

  TelefonosForms = new FormGroup({
    telf_id: new FormControl(0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    tiptelf_id: new FormControl('', Validators.required),
    /*
    idoperadoratelefonica: new FormControl(''),
    telf_detalleplanoperadoratelefonica: new FormControl(''),
    */
    telf_numero: new FormControl('',
      [Validators.required, this.validar.validarLongitudMinMax(7, 13), this.validar.VFN_SoloNumeros()]),
    telf_predeterminado: new FormControl(true),
    telf_estado: new FormControl(''),
    telf_descripcion: new FormControl(''),
    telf_fecha_mod: new FormControl(this.fechas.fecha()),
    telf_esactivo: new FormControl(true),
    telf_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetTelefonosForms() {
    this.TelefonosForms.reset({
      telf_id: 0,
      per_id: 0,
      tiptelf_id: '',
      /*
      idoperadoratelefonica: '',
      telf_detalleplanoperadoratelefonica: '',
      */
      telf_numero: '',
      telf_predeterminado: true,
      telf_estado: '',
      telf_descripcion: '',
      telf_fecha_mod: this.fechas.fecha(),
      telf_esactivo: true,
      telf_origendatos: 'Gestion_Equifax',
    });
  }

  TipoTelefonoList: Tipo_TelefonoI[] = [];

  ListarTipoTelefonos() {
    this.api
      .GetTipo_TelefonoFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.TipoTelefonoList = tracks['data'];
        })
      )
    .subscribe();
  }

  Operadora: any[] = [
    { id: 1, name: 'MOVISTAR', value: '1' },
    { id: 2, name: 'CLARO', value: '2' },
    { id: 3, name: 'CNT', value: '3' },
    { id: 4, name: 'TUENTI', value: '4' },
    { id: 5, name: 'OTRO', value: '5' },
  ];

  PlanOperadoraTelefonica: any[] = [
    { id: 1, name: 'PREPAGO', value: '1' },
    { id: 2, name: 'POSPAGO', value: '2' },
    { id: 3, name: 'EMPRESARIAL', value: '3' },
    { id: 4, name: 'FIJA', value: '4' },
    { id: 5, name: 'OTRO', value: '5' },
  ];

  Estado: any[] = [
    { id: 1, name: 'EQUIVOCADO', value: 'EQUIVOCADO' },
    { id: 2, name: 'INCORRECTO', value: 'INCORRECTO' },
    { id: 3, name: 'NO CONTESTA', value: 'NO CONTESTA' },
    { id: 4, name: 'CONTESTA', value: 'CONTESTA' },
    { id: 5, name: 'BUZON', value: 'BUZON' },
    { id: 6, name: 'NO RECIBE LLAMADAS', value: 'NO RECIBE LLAMADAS' },
    { id: 7, name: 'MENSAJE DE WHATSAPP', value: 'MENSAJE DE WHATSAPP' },
  ];

  GuardarObjetoTelefonos(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.tiptelf_id = Number(datos.tiptelf_id);
    //datos.telf_esactivo = datos.telf_esactivo.toString() === 'true' ? '1' : '0';
    //datos.telf_predeterminado = datos.telf_predeterminado.toString() === 'true' ? '1' : '0';
    if (this.TituloFormularioAgregarTelefonos === 'Editar') {
      datos.telf_origendatos =
        datos.telf_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              //this.CerrarModalAgregarTelefonos();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(4);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    } else {
      datos.telf_origendatos =
        'Gestion_Equifax IN/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PostTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              //this.CerrarModalAgregarTelefonos();
              this.alerta.RegistroAgregado();
              //this.BuscarInfAdicional(4);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  GuardarObjetoTelefonosEditar(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.tiptelf_id = Number(datos.tiptelf_id);
    datos.telf_esactivo = datos.telf_esactivo.toString() === 'true' ? '1' : '0';
    datos.telf_predeterminado = datos.telf_predeterminado.toString() === 'true' ? '1' : '0';
    if (this.TituloFormularioAgregarTelefonos === 'Editar') {
      datos.telf_origendatos =
        datos.telf_origendatos +
        ' UP/' +
        this.Usuario.ges_nombres +
        ' ' +
        this.Usuario.ges_apellidos;
      this.api
        .PutTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.CerrarModalAgregarTelefonos();
              this.alerta.RegistroActualizado();
              //this.BuscarInfAdicional(4);
              this.MostrarContactos = true;
              this.BuscarComplementos({
                tipo: 1,
                identificacion: this.PersonaInf.per_identificacion,
                servicio: this.AsignacionInf.pgs_id
              });
            } else {
              this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorEnLaOperacion();
            throw new Error(error);
          })
        )
      .subscribe();
    }
  }

  AbrirModalAgregarTelefono(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarTelefonos = 'Agregar';
    } else {
      this.TituloFormularioAgregarTelefonos = 'Editar';
    }

    this.TelefonosForms.patchValue({
      per_id: this.PersonaInf?.per_id,
    });

    this.PersonaConsultaForms.patchValue({
      per_identificacion: this.PersonaInf.per_identificacion,
      per_nombrecompleto: this.PersonaInf.per_nombrecompleto
    });

    (<HTMLElement>(
      document.getElementById('ModalAgregarTelefono')
    )).classList.add('modal--show');
  }

  CerrarModalAgregarTelefonos() {
    (<HTMLElement>(
      document.getElementById('ModalAgregarTelefono')
    )).classList.remove('modal--show');
    this.TituloFormularioAgregarTelefonos = '';
    this.ResetTelefonosForms();
  }

  CargarElementoAgregarTelefonos(datos: any) {
    this.TelefonosForms.patchValue({
      telf_id: datos.telf_id,
      per_id: datos.per_id,
      tiptelf_id: datos.tiptelf_id,

      telf_numero: datos.telf_numero,
      telf_descripcion: datos.telf_descripcion,
      telf_predeterminado: datos.telf_predeterminado === '1' ? true : false,
      telf_estado: datos.telf_estado ?? null,
      telf_fecha_mod: this.fechas.fechaFormato(datos.telf_fecha_mod),
      telf_esactivo: datos.telf_esactivo === '1' ? true : false,
      telf_origendatos: datos.telf_origendatos
    });
    console.log(this.TelefonosForms.value);
    this.guardarEstadoTelefono(this.TelefonosForms.value);
  }

  guardarEstadoTelefono(datos: any) {
    console.log('LLAMOS' + datos)
    datos.per_id = Number(datos.per_id);
    datos.tiptelf_id = Number(datos.tiptelf_id);
    datos.telf_esactivo = datos.telf_esactivo.toString() === 'true' ? '1' : '0';
    datos.telf_predeterminado = datos.telf_predeterminado.toString() === 'true' ? '1' : '0';
    datos.telf_origendatos =
      datos.telf_origendatos +
      ' UP/' +
      this.Usuario.ges_nombres +
      ' ' +
      this.Usuario.ges_apellidos;
    this.api
      .PutTelefono(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.alerta.RegistroActualizado();
            this.MostrarContactos = true;
            this.BuscarComplementos({
              tipo: 1,
              identificacion: this.PersonaInf.per_identificacion,
              servicio: this.AsignacionInf.pgs_id
            });
          } else {
            this.alerta.ErrorEnLaPeticion(tracks['mensaje']);
          }
        }),
        catchError((error) => {
          this.alerta.ErrorEnLaOperacion();
          throw new Error(error);
        })
      )
    .subscribe();
  }


  telf_estado: string | null = null; // (no lo usas aquí, pero está bien)

  public estadosNoPred = new Set(['INCORRECTO','EQUIVOCADO','NO CONTESTA']);

  public onEstadoChange(fila: any, val: string | null) {
    console.log('onEstadoChange fired. value =', val);
    fila.telf_estado = val;
    fila.telf_predeterminado = (val && this.estadosNoPred.has(val)) ? 0 : 1;
    this.TelefonosForms.patchValue({
      telf_id: fila.telf_id,
      per_id: fila.per_id,
      tiptelf_id: fila.tiptelf_id,

      telf_numero: fila.telf_numero,
      telf_descripcion: fila.telf_descripcion,
      telf_predeterminado: fila.telf_predeterminado === '1' ? true : false,
      telf_estado: fila.telf_estado ?? null,
      telf_fecha_mod: this.fechas.fechaFormato(fila.telf_fecha_mod),
      telf_esactivo: fila.telf_esactivo === '1' ? true : false,
      telf_origendatos: fila.telf_origendatos
    });
    this.guardarEstadoTelefono(this.TelefonosForms.value);
  }
  EliminarElementoTelefonos(elemento: TelefonoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.telf_esactivo = '3';
        this.api.PutTelefono(elemento).subscribe((x) => {
          //this.BuscarInfAdicional(4);
          this.MostrarContactos = true;
          this.BuscarComplementos({
            tipo: 1,
            identificacion: this.PersonaInf.per_identificacion,
            servicio: this.AsignacionInf.pgs_id
          });
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  // ****************************************** MODAL GESTIONES ANTERIORES *****************************************************************
  ListaGestionesAnt: any[] = [];
  AbrirModalGestionesAnteriores() {
    this.BuscarInfAdicional(5);
    (<HTMLElement>(
      document.getElementById('ModalGestionesAnteriores')
    )).classList.add('modal--show');
  }

  CerrarModalGestionesAnteriores() {
    //this.ListaGestionesAnt = [];
    (<HTMLElement>(
      document.getElementById('ModalGestionesAnteriores')
    )).classList.remove('modal--show');
    // this.ResetGestionForms();
  }

  // ****************************************** MODAL GESTION RECIENTE *****************************************************************
  //ListaGestionesRec: any[] = [];
  AbrirModalGestionReciente() {
    //this.BuscarInfAdicional(6);
    (<HTMLElement>(
      document.getElementById('ModalGestionReciente')
    )).classList.add('modal--show');
  }

  CerrarModalGestionReciente() {
    //this.ListaGestionesRec = [];
    (<HTMLElement>(
      document.getElementById('ModalGestionReciente')
    )).classList.remove('modal--show');
  }

  // ****************************************** OTROS ELEMENTOS *****************************************************************

  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - DIRECCION - EDITAR  ////////////////////////////////////////////////
  PaisList: any[] = [];
  ListarPais() {
    this.PaisList = [];
    this.api
      .GetPaisFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.PaisList = tracks['data'];
          //this.DatosTemporalesBusqueda = tracks['data'];
          if (this.PaisList.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {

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

  SeleccionarPais() {
    let pais_id = this.DireccionesForms.get('pais_id')?.value;
    if (pais_id != null) {
      this.ListarProvincia(pais_id!.toString());
    }
  }

  ProvinciaList: any[] = [];
  ListarProvincia(pais_id: string) {
    this.api
      .GetProvinciaFracionadoFiltro(pais_id, 9)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.ProvinciaList = datos;
        })
      )
    .subscribe();
  }

  SeleccionarProvincia() {
    let pro_id = this.DireccionesForms.get('pro_id')?.value;
    if (pro_id != null) {
      this.ListarCanton(pro_id!.toString());
    }
  }

  CantonList: any[] = [];
  ListarCanton(pro_id: string) {
    this.api
      .GetCantonFracionadoFiltro(pro_id, 9)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.CantonList = datos;
        })
      )
    .subscribe();
  }

  SeleccionarCanton() {
    let cant_id = this.DireccionesForms.get('cant_id')?.value;
    if (cant_id != null) {
      this.ListarParroquia(cant_id!.toString());
    }
  }

  ParroquiaList: any[] = [];
  ListarParroquia(cant_id: string) {
    this.api
      .GetParroquiaFracionadoFiltro(cant_id, 9)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.ParroquiaList = datos;
        })
      )
    .subscribe();
  }

  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - DIRECCION - AGREGAR  ////////////////////////////////////////////////
  // Flags de carga simples (si quieres por-fila, puedes moverlos dentro del objeto nc)
  paisLoading = false;
  provLoading = false;
  cantLoading = false;
  parrLoading = false;

  // Listas (ya las tienes; las dejo aquí por claridad)
  PaisList2: any[] = [];
  ProvinciaList2: any[] = [];
  CantonList2: any[] = [];
  ParroquiaList2: any[] = [];

  // Util: normaliza a string si la API lo necesita
  private toStr(id: any): string {
    return id != null ? String(id) : '';
  }

  // Carga Países (igual a tu ListarPais2, solo con flag)
  ListarPais2() {
    this.paisLoading = true;
    this.PaisList2 = [];
    this.api.GetPaisFracionado(this.FraccionDatos, this.RangoDatos)
    .pipe(
      map(tracks => {
        this.PaisList2 = tracks['data'] || [];
      }),
      catchError(err => {
        this.alerta.ErrorAlRecuperarElementos();
        throw err;
      })
    )
    .subscribe({
      complete: () => this.paisLoading = false
    });
  }

  // Carga Provincias por país
  private cargarProvincias(pais_id: string) {
    this.provLoading = true;
    this.ProvinciaList2 = [];
    this.api.GetProvinciaFracionadoFiltro(this.toStr(pais_id), 9)
    .pipe(map(tracks => this.ProvinciaList2 = tracks['data'] || []))
    .subscribe({
      complete: () => this.provLoading = false
    });
  }

  // Carga Cantones por provincia
  private cargarCantones(pro_id: string) {
    this.cantLoading = true;
    this.CantonList2 = [];
    this.api.GetCantonFracionadoFiltro(this.toStr(pro_id), 9)
    .pipe(map(tracks => this.CantonList2 = tracks['data'] || []))
    .subscribe({
      complete: () => this.cantLoading = false
    });
  }

  // Carga Parroquias por cantón
  private cargarParroquias(cant_id: string) {
    this.parrLoading = true;
    this.ParroquiaList2 = [];
    this.api.GetParroquiaFracionadoFiltro(this.toStr(cant_id), 9)
    .pipe(map(tracks => this.ParroquiaList2 = tracks['data'] || []))
    .subscribe({
      complete: () => this.parrLoading = false
    });
  }

  // Encadenadores (se llaman desde (ngModelChange))
  onPaisChange(nc: any) {
    // limpiar descendientes
    nc.pro_id = null;
    nc.cant_id = null;
    nc.parr_id = null;
    this.ProvinciaList2 = [];
    this.CantonList2 = [];
    this.ParroquiaList2 = [];
    if (nc.pais_id) {
      this.cargarProvincias(nc.pais_id);
    }
  }

  onProvinciaChange(nc: any) {
    nc.cant_id = null;
    nc.parr_id = null;
    this.CantonList2 = [];
    this.ParroquiaList2 = [];
    if (nc.pro_id) {
      this.cargarCantones(nc.pro_id);
    }
  }

  onCantonChange(nc: any) {
    nc.parr_id = null;
    this.ParroquiaList2 = [];
    if (nc.cant_id) {
      this.cargarParroquias(nc.cant_id);
    }
  }

  ////////////////////////////////////////  ELEMENTOS DE BUSQUEDA - COMBOBOX DE GESTIÓN  ////////////////////////////////////////////////
  tipoGestionList: Tipo_GestionI[] = [];
  ListarTipoGestion() {
    this.api
      .GetTipoGestionFracionado(0, 0)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.tipoGestionList = datos;
        })
      )
    .subscribe();
  }

  medioContactadoList: Medio_ContactadoI[] = [];
  ListarMedioContactado() {
    this.api
      .GetMedioCFracionado(0, 0)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.medioContactadoList = datos;
        })
      )
    .subscribe();
  }

  actividadComercialList: Actividad_ComercialI[] = [];
  ListarActividadComercial() {
    this.api
      .GetACFracionado(0, 0)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.actividadComercialList = datos;
        })
      )
    .subscribe();
  }

  SeleccionarTipoS() {
    const tips_id = Number(this.busquedaForms.get('tipoServicio')?.value);
    // limpiar el combo dependiente (servicios), NO ListaTipos
    this.ListaSb = [];
    this.busquedaForms.patchValue({ servicio: 0 });

    if (tips_id > 0) {
      this.ListarServicioObjeto(tips_id);
    }
  }

  ListaTipos: Tipo_ServicioI[] = [];
  ListaSb: ServicioI[] = [];
  ListarServicioObjeto(valor: number) {
    this.loading = true;
    if (this.UltimaGestion) {
      this.api.GetServicioFracionadoFiltro(valor.toString(), 9)
        .pipe(
          map(tracks => {
            this.ListaSb = tracks['data'];
            console.log(this.ListaSb);
          }),
          catchError(error => {
            this.alerta.ErrorAlRecuperarElementos();
            throw error;
          }),
        )
      .subscribe();
    } else {
      this.api.GetServicioFracionadoFiltro(valor.toString(), 9)
        .pipe(
          map(tracks => {
            this.ListaSb = tracks['data'];
            this.GestionLlamadaForms.get('gest_servicioTid').setValue(this.ListaSb[0].serv_id);

            console.log(this.ListaSb);
          }),
          catchError(error => {
            this.alerta.ErrorAlRecuperarElementos();
            throw error;
          }),
        )
      .subscribe();
    }
  }

  ListarTipoS() {
    this.ListaTipos = [];
    this.api
      .GetTipoServicioFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaTipos = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  ListarServicioObjeto2(valor: number) {
    this.api.GetServicioFracionadoFiltro(valor.toString(), 9)
      .pipe(
        map(tracks => {
          this.ListaSb = tracks['data'];
          this.GestionLlamadaForms.get('gest_servicioTid').setValue(this.ListaSb[0].serv_id);
          console.log(this.ListaSb);
        }),
        catchError(error => {
          this.alerta.ErrorAlRecuperarElementos();
          throw error;
        }),
      )
    .subscribe();
  }

  // ****************************************** METODOS PARA LLAMAR TELEFONOS, CORREOS y DIRECCION PARA CHECKS *****************************************************************
  ActualizarTelefonosSeleccionados() {
    const seleccionados = this.ListaTelefonos
      .filter(t => t.selected)
      .map(t => t.telf_numero)
      .join(', ');

    this.GestionLlamadaForms.get('gest_llam_contactos')?.setValue(seleccionados);
  }

  ActualizarCorreosSeleccionados() {
    const seleccionados = this.ListaCorreos
      .filter(c => c.selected)
      .map(c => c.cor_mail)
      .join(', ');

    this.GestionLlamadaForms.get('gest_llam_correos')?.setValue(seleccionados);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.ResetGestionLlamadaForms();
    this.ResetGestionLlamadaFormsModal();
    this.ResetInformacionForms();
    //this.ResetNotificacionForms();
    /************ variables de Contenido ********** */
    this.loading = false;
    // this.itemBusqueda.patchValue('');
    // this.txtBusqueda.patchValue('');
    //this.ListaEstado = [];
    this.TituloFormulario = '';
    this.Persona = '';
    this.GestionLlamadaForms.get('gest_cuentaCservicio')?.enable();
    this.GestionLlamadaForms.get('gest_servicioTid').enable();
    this.GestionLlamadaForms.get('gest_califica').enable();
    this.GestionLlamadaForms.get('calif_id').enable();
    this.GestionLlamadaForms.get('sco_id').enable();
    this.GestionLlamadaForms.get('gest_tipoplan').enable();
    this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar').enable();
    this.GestionLlamadaForms.get('prodserv_id').enable();
    //this.GestionLlamadaForms.get('planserv_id').enable();
    this.visibleCamposGestion = true;          // por si quedó oculto antes
    //this.setCamposOfertaModo('opcional');     
    this.PersonaInf = null;
    this.AsignacionInf = null;
    this.ListaCorreos = [];
    this.ListaDirecciones = [];
    this.ListaTelefonos = [];
    //this.ProductoSeleccionado = null;
    this.ActDesControles(0);
  }

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;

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

  EncerarVariablesPaginacion() {
    this.ContadorDatos = 0;
    this.RangoPaginacion = 0;
    this.InicioPaginacion = 0;
    this.FinalPaginacion = 0;
    this.DatosTemporales = [];
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];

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

    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    ThIdentificacion.style.color = '';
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

    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Identificacion') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaGestionar.filter((elemento) => {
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

    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaGestionar.filter((elemento) => {
          return elemento.nombres_per.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombre.style.color = 'red';
      } else {
        ThNombre.style.color = '';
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
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    ThIdentificacion.style.color = '';
    ThNombre.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }

  TodasServicioList: any[] = [];
  ListarServicioT() {
    this.api
      .GetServicioFracionado(0, 0)
      .pipe(
        map((tracks) => {
          let datos = tracks['data'];
          this.TodasServicioList = datos;
          if (this.busquedaForms.get('servicio')?.value != 0) {
            this.TodasServicioList = this.TodasServicioList.filter(f => f.tippserv_id === Number(this.busquedaForms.get('servicio')?.value));
          } else {
            //console.log(this.AsignacionInf)
            //this.buscarTipoServicio(this.AsignacionInf.serv_id);
          }

        })
      )
    .subscribe();
  }

  SeleccionarServicio() {
    let gest_servicioTid = this.GestionLlamadaForms.get('gest_servicioTid')?.value;
    this.ListaProducto = [];
    this.ListaPlan = [];

    this.GestionLlamadaForms.patchValue({
      prodserv_id: 0
    });

    if (gest_servicioTid) {
      this.ListarProducto(gest_servicioTid);
    }
  }

  servicioRecuperado: any;
  consultarServicioR(servicio: string, callback: (dato: any) => void) {
    this.api
    .GetServicioFracionadoFiltro(servicio, 5)
    .pipe(map((tracks) => tracks['data'][0]))
    .subscribe((dato) => {
      this.servicioRecuperado = dato;
      callback(dato);
    });
  }

  ListarGDNG(num: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    if (num === 1) {
      this.FraccionDatos = 0;
    }
    let datos = this.BuscarForms.value;
    this.AsignacionInf
    let filtro: FiltroAsignacionesGestoresGestion = {
      identificacion: (datos.identificacion == ''
        ? '0'
        : datos.identificacion)!,
      nombres_persona: (datos.nombres_persona == ''
        ? '0'
        : datos.nombres_persona)!,
      servicio:
        datos.servicio == 0 ? this.TodasServicios : [Number(datos.servicio)],
      // cartera: [7,10],
      gestor: datos.gestor!,
      tipo: 0,
    }
    this.loading = true;
    this.ListaGestionar = [];
    this.api
      .GetAsignacionGestorFiltroGestion(filtro)
      .pipe(
        map((tracks) => {
          this.ListaGestionar = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaGestionar.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
            this.ContadorDatosGeneral = 0;
            this.ContadorDatos = 0;
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaGestionar.length;
            this.FraccionarValores(this.ListaGestionar, this.ConstanteFraccion);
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

  idtipoServicio = 0;
  buscarTipoServicio(idServicio: number) {
    console.log(idServicio)
    this.api
      .GetServicioFracionadoFiltro(idServicio.toString(), 5)
      .pipe(
        map((tracks) => {
          this.idtipoServicio = tracks['data'][0].tippserv_id;
          console.log(this.idtipoServicio);
          this.ListarServicioObjeto(this.idtipoServicio)
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  buscarTipoServicio2(idServicio: number) {
    console.log(idServicio)
    this.api
      .GetServicioFracionadoFiltro(idServicio.toString(), 5)
      .pipe(
        map((tracks) => {
          this.idtipoServicio = tracks['data'][0].tippserv_id;
          console.log(this.idtipoServicio);
          this.ListarServicioObjeto2(this.idtipoServicio)
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  NuevosCorreos: any[] = [];
  AgregarFilaNueva() {
    this.NuevosCorreos.push({
      cor_mail: '',
      corr_tip_id: null,
      cor_descripcion: '',
      cor_predeterminado: false,
      contesta: false
    });
  }

  EliminarNuevoCorreo(i: number) {
    this.NuevosCorreos.splice(i, 1);
  }

  GuardarNuevoCorreo(i: number) {
    const correo = this.NuevosCorreos[i];
    
    if (!correo.cor_mail) return; // validación mínima
    const cSaved: any = {
      per_id: this.PersonaInf.per_id,
      cor_mail: correo.cor_mail,
      corr_tip_id: correo.corr_tip_id,
      cor_predeterminado: correo.cor_predeterminado.toString() === 'true' ? '1' : '0',
      cor_esactivo: '1',
      cor_origendatos: '',
      cor_descripcion: ''
    };

    this.GuardarObjetoCorreo(cSaved);
    this.EliminarNuevoCorreo(i);
    console.log(cSaved)
  }

  NuevosTelefonos: any[] = [];
  AgregarTelefonoFilaNueva() {
    this.NuevosTelefonos.push({
      telf_numero: '',
      tiptelf_id: null,
      telf_descripcion: '',
      telf_predeterminado: false,
      contesta: false
    });
  }

  EliminarTelefonoNuevo(i: number) {
    this.NuevosTelefonos.splice(i, 1);
  }

  GuardarNuevoTelefono(i: number) {
    const telefono = this.NuevosTelefonos[i];
    if (!telefono.telf_numero) return; // validación mínima
    const tSaved: any = {
      per_id: this.PersonaInf.per_id,
      telf_numero: telefono.telf_numero.toString(),
      tiptelf_id: telefono.tiptelf_id,
      telf_predeterminado: telefono.telf_predeterminado.toString() === 'true' ? '1' : '0',
      telf_esactivo: '1',
      telf_origendatos: ''
    };
    console.log(tSaved)
    this.GuardarObjetoTelefonos(tSaved);
    this.EliminarTelefonoNuevo(i);
  }

  NuevasDirecciones: any[] = [];
  AgregarFilaNuevaDireccion() {
    this.NuevasDirecciones.push({
      dir_completa: '',
      dir_tip_id: null,
      dir_observacion: '',
      pais_id: null,
      pro_id: null,
      cant_id: null,
      parr_id: null
    });
  }

  EliminarNuevaDireccion(i: number) {
    this.NuevasDirecciones.splice(i, 1);
  }

  GuardarNuevaDireccion(i: number) {
    const dir = this.NuevasDirecciones[i];
    if (!dir.dir_completa) return; // validación mínima
    const dirSaved: any = {
      per_id: this.PersonaInf.per_id,
      dir_completa: dir.dir_completa,
      dir_tip_id: dir.dir_tip_id,
      pais_id: dir.pais_id,
      pro_id: Number(dir.pro_id),
      cant_id: Number(dir.cant_id),
      parr_id: Number(dir.parr_id),
      dir_esactivo: '1',
      dir_origendatos: '',
      dir_observacion: ''
    };
    this.GuardarObjetoDirecciones(dirSaved);
    this.EliminarNuevaDireccion(i);
    console.log(dirSaved)
  }

  public horaPorDefecto() {
    const ahora = new Date();
    ahora.setMinutes(ahora.getMinutes() + 10); // suma 2 minutos
    const hh = String(ahora.getHours()).padStart(2, '0');
    const mm = String(ahora.getMinutes()).padStart(2, '0');
    const horaFormateada = `${hh}:${mm}`; // ejemplo: "20:39"
    this.GestionLlamadaForms.get('gest_hora_volver_llamar')!.patchValue(horaFormateada);
  }

  public fechaPorDefecto() {
    const hoy = new Date();
    const yyyy = hoy.getFullYear();
    const MM = String(hoy.getMonth() + 1).padStart(2, '0');
    const dd = String(hoy.getDate()).padStart(2, '0');
    const fechaFormateada = `${yyyy}-${MM}-${dd}`;
    this.GestionLlamadaForms.get('gest_llam_fecha_volverallamar')!.patchValue(fechaFormateada);
  }

}
