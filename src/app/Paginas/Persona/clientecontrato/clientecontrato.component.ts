import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, map, Observable } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI } from 'src/app/Modelos/login.interface';
import {
  ArchivoEliminar, Cliente_ContratoI, DetalleDocumentosI, EstadoSeguimientoI,
  GestorI, Tipo_TelefonoI, CabeceraDocumentos,
  Cabercera_DocumentosI
} from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';
import { Estados_Seguimiento } from 'src/app/Clases/Estados_Seguimiento';

@Component({
  selector: 'app-clientecontrato',
  templateUrl: './clientecontrato.component.html',
  styleUrl: './clientecontrato.component.css'
})

export class ClientecontratoComponent implements OnInit {
  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private router: Router,
    private route: ActivatedRoute,
    private Estados_Seguimiento: Estados_Seguimiento
  ) { }

  ngOnInit(): void {
    this.ListaSegClienteContrato = [];
    this.cargarEstadosXRol(this.Usuario.ges_rol)
    const pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    const per = this.route.snapshot.paramMap.get('per');
    const serv = this.route.snapshot.paramMap.get('serv');
    const idges = this.route.snapshot.paramMap.get('idges');
    const contid = this.route.snapshot.paramMap.get('contid');
    const gesidg = this.route.snapshot.paramMap.get('gesidg');
    const idgest = this.route.snapshot.paramMap.get('idgest');
    const gesid = this.route.snapshot.paramMap.get('gesid');
    const ruc = this.route.snapshot.paramMap.get('ruc');
    const perid = this.route.snapshot.paramMap.get('perid');
    
    if (pnumerico && per && idges) {
      this.ListarCCS(pnumerico, 5);
      this.getContrato(pnumerico);
    }

    if (pnumerico && per && serv && gesidg && idgest) {
      this.ListarCCS(pnumerico, 5);
      this.getContrato(pnumerico);
    }

    if (contid && gesidg) {
      this.TituloFormulario = 'Agregar'
      this.ListarEstadoSeguimientos();
      this.ListarGestores();
      this.ClienteCForms.get('cont_id')?.patchValue(Number(contid));
      this.recuperarClicnotrato(this.ClienteCForms.get('cont_id')?.value)

      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.patchValue(Number(gesidg));
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.patchValue(Number(this.Usuario.ges_id));
      this.ClienteCForms.get('ges_id_interactua')?.patchValue(Number(this.Usuario.ges_id));
      this.getContrato(contid);
    } 
    else if (contid && ruc && perid && gesid) {
      this.TituloFormulario = 'Agregar'
      this.ListarEstadoSeguimientos();
      this.ListarGestores();
      this.ClienteCForms.get('cont_id')?.patchValue(Number(contid));
      this.recuperarClicnotrato(this.ClienteCForms.get('cont_id')?.value);

      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.patchValue(Number(gesid));
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.patchValue(Number(this.Usuario.ges_id));
      this.ClienteCForms.get('ges_id_interactua')?.patchValue(Number(this.Usuario.ges_id));
      this.getContrato(contid);
    } else {
      this.TituloFormulario = '';
      //this.ListarElementos(1);
    }

  }
  
  onEstadoChange() {
    const c = Number(this.ClienteCForms.get('ests_id').value);
    const contratosSet = new Set<number>(this.listaClienteContratos);
    const existe = contratosSet.has(c);
    if (existe === true) {
      this.banderaControldeCC = true;

    } else {
      this.banderaControldeCC = false;
    }
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'clientecontrato';
  }) as ResultadoMenuI;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  Rol: string = this.Usuario.ges_rol;
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;
  contrato: any;

  getContrato(valor: string) {
    this.api
      .GetContratoFiltrarContratoUnico(valor, 1)
      .pipe(
        map((tracks) => {
          this.contrato = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  estadoSeguimiento!: EstadoSeguimientoI;

  getBuscarES(valor: string, tipo: number): Observable<any> {
    return this.api.GetBuscarES(valor, tipo).pipe(
      catchError((error) => {
        this.loading = false;
        this.alerta.ErrorAlRecuperarElementos();
        throw error;
      })
    );
  }

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Descripción',
    'Descripción Incompleta',
    'Estado',
  ];

  ParametrosEstado: any[] = [
    { name: 'Activo', value: 1 },
    { name: 'Inactivo', value: 0 },
    // { name: 'Eliminados', value: 3 },
  ];

  itemBusqueda = new FormControl('', [Validators.required]);
  txtBusqueda = new FormControl('', [Validators.required]);

  GetBusquedaPor(item: string) {
    this.itemBusqueda.patchValue(item);
    this.txtBusqueda.patchValue('');
    const inputElement = document.getElementById(
      'txtValorBusqueda'
    ) as HTMLInputElement;

    if (item.length > 0 && inputElement != null) {
      inputElement.focus();
    }
  }

  ConvertirMayusculas() {
    this.txtBusqueda.patchValue(
      this.txtBusqueda.value!.toUpperCase()
    );
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaClienteC: Cliente_ContratoI[] = [];
  ListaSegClienteContrato: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;
  CabeceraDocInf!: Cabercera_DocumentosI | null;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaClienteC = [];
      this.FraccionDatos = 0;
    }

    this.ListaClienteC = [];
    this.loading = true;
    this.api
      .GetClienteContratoFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          console.log(tracks['data']);
          this.ListaClienteC = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaClienteC.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaClienteC.length;
            this.FraccionarValores(
              this.ListaClienteC,
              this.ConstanteFraccion
            );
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

  ListarCCS(parametro: string, tipo: number) {
    this.ListaSegClienteContrato = [];
    this.loading = true;
    this.api
      .GetClienteContratoFracionadoFiltro(parametro, tipo)
      .pipe(
        map((tracks) => {
          console.log(tracks['data']);
          this.ListaSegClienteContrato = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaSegClienteContrato.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;

            this.ContadorDatosGeneral = this.ListaSegClienteContrato.length;
            this.FraccionarValores(
              this.ListaSegClienteContrato,
              this.ConstanteFraccion
            );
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

  ListaEstadoS: EstadoSeguimientoI[] = [];
  ocultarEs!: string;

  ListarEstadoSeguimientos() {
    this.ListaEstadoS = [];
    this.api
      .GetEstado_SeguimientoFracionado(this.FraccionDatos, this.RangoDatos, Number(this.Usuario.ges_id))
      .pipe(
        map((tracks) => {
          this.ListaEstadoS = tracks['data'];
          if (this.ListaEstadoS.length === 0) {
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

  ListaGestor: GestorI[] = [];
  ListarGestores() {
    this.ListaGestor = [];
    this.api
      .GetGestoresFracionado2(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaGestor = tracks['data'];
          if (this.ListaGestor.length === 0) {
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

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona: string = '';

  ClienteCForms = new FormGroup({
    cli_con_id: new FormControl(0, Validators.required),
    cont_id: new FormControl(0, Validators.required),
    ests_id: new FormControl(0, Validators.required),
    clicon_entrega_documentos_gestor: new FormControl(0, Validators.required),
    clicon_entrega_documentos_coordinador: new FormControl(0, Validators.required),
    ges_id_interactua: new FormControl(0, Validators.required),
    clicon_fecha_act: new FormControl(this.Fechas.fecha()),
    clicon_fecha_desact: new FormControl(this.Fechas.fecha()),
    clicon_fecha_in: new FormControl(this.Fechas.fecha()),
    clicon_fecha_mod: new FormControl(this.Fechas.fecha()),
    clicon_esactivo: new FormControl(true)
  });

  ResetClienteCForms() {
    this.ClienteCForms.reset({
      cli_con_id: 0,
      cont_id: 0,
      ests_id: 0,
      ges_id_interactua: 0,
      clicon_entrega_documentos_gestor: 0,
      clicon_entrega_documentos_coordinador: 0,
      clicon_fecha_act: this.Fechas.fecha(),
      clicon_fecha_desact: this.Fechas.fecha(),
      clicon_fecha_in: this.Fechas.fecha(),
      clicon_fecha_mod: this.Fechas.fecha(),
      clicon_esactivo: true
    });
  }

  ActDesControles(num: number) {
    if (num === 0) { //inactivos
      this.ClienteCForms.get('cli_con_id')?.disable()
      this.ClienteCForms.get('cont_id')?.disable()
      this.ClienteCForms.get('ests_id')?.disable()
      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.disable()
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.disable()
      this.ClienteCForms.get('ges_id_interactua')?.disable()
      this.ClienteCForms.get('clicon_fecha_act')?.disable()
      this.ClienteCForms.get('clicon_fecha_desact')?.disable()
      this.ClienteCForms.get('clicon_fecha_in')?.disable()
      this.ClienteCForms.get('clicon_fecha_mod')?.disable()
      this.ClienteCForms.get('clicon_esactivo')?.disable()
      this.CabeceraInfoForms.get('observacion')?.disable();
    }
    if (num === 1) { //activos
      this.ClienteCForms.get('cli_con_id')?.enable()
      this.ClienteCForms.get('cont_id')?.enable()
      this.ClienteCForms.get('ests_id')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.enable()
      this.ClienteCForms.get('ges_id_interactua')?.enable()
      this.ClienteCForms.get('clicon_fecha_act')?.enable()
      this.ClienteCForms.get('clicon_fecha_desact')?.enable()
      this.ClienteCForms.get('clicon_fecha_in')?.enable()
      this.ClienteCForms.get('clicon_fecha_mod')?.enable()
      this.ClienteCForms.get('clicon_esactivo')?.enable()
    }
    if (num === 2) { //edicion
      this.ClienteCForms.get('cli_con_id')?.enable()
      this.ClienteCForms.get('cont_id')?.enable()
      this.ClienteCForms.get('ests_id')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.enable()
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.enable()
      this.ClienteCForms.get('ges_id_interactua')?.enable()
      this.ClienteCForms.get('clicon_esactivo')?.enable()
    }
  }

  AgregarEditarElemento(num: number) {
    if (num === 1) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Agregar';
      this.ActDesControles(2)
    }
    if (num === 2) {
      this.ActDesControles(0);
      this.TituloFormulario = 'Editar';
      this.ActDesControles(2)
    }
    if (num === 3) {
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0)
    }
  }

  CerrarAgregarEditarElemento() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    let per = this.route.snapshot.paramMap.get('per');
    let serv = this.route.snapshot.paramMap.get('serv');
    let idges = this.route.snapshot.paramMap.get('idges');
    let contid = this.route.snapshot.paramMap.get('contid');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let perid = this.route.snapshot.paramMap.get('perid');
    let gesid = this.route.snapshot.paramMap.get('gesid');
    let idgest = this.route.snapshot.paramMap.get('idgest');
    let ruc = this.route.snapshot.paramMap.get('ruc');

    if (contid && ruc && perid && gesid) {
      this.router.navigate(['/inicio']);
    }
    else if (pnumerico && per && serv && gesidg && idgest) {
      this.router.navigate(['/inicio']);
    } else
    if (contid && gesidg) {
      this.router.navigate(['/contratos/contratosgenerados']);
    }
    else if (pnumerico && per && idges) {
      this.router.navigate(['/contratos/contratosgenerados']);
    }
    else {
      this.router.navigate(['/contratos/contratosgenerados']);
    }
  }

  CerrarListaElemento() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    let per = this.route.snapshot.paramMap.get('per');
    let idges = this.route.snapshot.paramMap.get('idges');
    let serv = this.route.snapshot.paramMap.get('serv');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let idgest = this.route.snapshot.paramMap.get('idgest');
    if (pnumerico && per && serv && gesidg && idgest) {
      this.router.navigate(['/inicio']);
    } 
    else if (pnumerico && per && idges) {
      this.router.navigate(['/contratos/contratosgenerados']);
    }
  }

  valorPasar: number = 0;
  valorText: string;
  tipoNum: number = 1;
  contratoRecuperadoSeg: any;

  GuardarObjeto(datos: any) {
    datos.ests_id = Number(datos.ests_id);
    datos.clicon_entrega_documentos_coordinador = datos.clicon_entrega_documentos_coordinador.toString();
    datos.clicon_entrega_documentos_gestor = datos.clicon_entrega_documentos_gestor.toString();
    datos.clicon_esactivo = datos.clicon_esactivo.toString() === "true" ? '1' : '0';
    this.banderaControldeCC = this.listaClienteContratos.includes(datos.ests_id);

    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutClienteContrato(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.valorPasar = tracks['data'];
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
              //this.alerta.RegistroActualizado();
            }
            else {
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
        .PostClienteContrato(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              const id = tracks['data'];
              this.getBuscarES(this.ClienteCForms.get('ests_id')?.value.toString(), 1)
                .subscribe((res) => {
                  this.estadoSeguimiento = res['data'];
                  if
                    (
                    this.estadoSeguimiento.ests_descripcion === 'SIN GENERAR'
                    || this.estadoSeguimiento.ests_descripcion === 'DOCUMENTOS INCORRECTOS'
                    || this.estadoSeguimiento.ests_descripcion === 'FALTA DOCUMENTOS'
                    || this.estadoSeguimiento.ests_descripcion === 'DOCUMENTOS ENVIADOS'
                    || this.estadoSeguimiento.ests_descripcion === 'NO APRUEBA EQUIFAX'
                    || this.estadoSeguimiento.ests_descripcion === 'APRUEBA EQUIFAX'
                    || this.estadoSeguimiento.ests_descripcion === 'LLAMADA DE BIENVENIDA') {
                    this.ocultarEs = 'si';
                    this.CabeceraForms.get('cab_doc_tipoSelecionado')?.patchValue('NINGUNO');
                    this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(Number(this.Usuario.ges_id));
                  }
                  if
                    (
                    this.estadoSeguimiento.ests_descripcion === 'CORREGIR INFORMACIÓN') {
                    this.ocultarEs = 'si';

                    this.CabeceraForms.get('cab_doc_tipoSelecionado')?.patchValue('NINGUNO');
                    this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(Number(this.Usuario.ges_id));
                    
                    this.api
                      .GetContratoFiltrarContratoXEstadoSegRecUnico(
                      id.toString(), this.tipoNum)
                      .pipe(
                        map((tracks) => {
                          this.contratoRecuperadoSeg = tracks['data'];
                          console.log(this.contratoRecuperadoSeg)
                          if (this.contratoRecuperadoSeg.ests_descripcion === 'CORREGIR INFORMACIÓN') {            
                            const calificacion = this.contratoRecuperadoSeg.calif_calificacion ?? '-';
                            const ruc = this.contratoRecuperadoSeg.cont_ruc ?? '-';
                            const razonSocial = this.contratoRecuperadoSeg.cont_razonsocial ?? '-';
                            const representante = this.contratoRecuperadoSeg.infosri_nombrereplegal ?? '-';
                            const cedulaRep = this.contratoRecuperadoSeg.infosri_cedulareplegal ?? '-';
                            const actividad = this.contratoRecuperadoSeg.cont_actividadcomercial ?? '-';
                            const contactos = this.contratoRecuperadoSeg.cont_contactos ?? '-';
                            const email = this.contratoRecuperadoSeg.cont_correos ?? '-';
                            //const tipoPlan = this.contratoRecuperado.planserv_descripcion ?? '-';
                            const tipoPlan = this.contratoRecuperadoSeg.cont_tipo_plan ?? '-';
                            const plan = this.contratoRecuperadoSeg.productoNombre + ' # de consultas ' + 
                            this.contratoRecuperadoSeg.cont_consultas + ' al mes $' 
                            + this.contratoRecuperadoSeg.cont_precio + ' + IVA' + ' EXCEPCIÓN DE ZONA APROBADA POR MIGUEL ARCOS';
                            const formaPago = this.contratoRecuperadoSeg.formaPago ?? '-';
                            const lead = this.contratoRecuperadoSeg.lead ?? '-';
                            const direccion = this.contratoRecuperadoSeg.cont_direccion ?? '-';

                            const mensaje = `
Buenos días, por favor ayúdeme generando un contrato:
Experto con calificación: ${calificacion}
RUC: ${ruc}
Razón social: ${razonSocial}
Representante legal: ${representante}
Cédula rep. legal: ${cedulaRep}
Actividad Comercial: ${actividad}
Contactos: ${contactos}
Email: ${email}
Tipo de Plan: ${tipoPlan}
Plan a contratar: ${plan}
Forma de Pago: ${formaPago}
Dirección: ${direccion}
Lead: ${lead}`;      
                            this.CabeceraForms.get('cab_doc_observacion')?.patchValue(mensaje);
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
                  if (
                    this.estadoSeguimiento.ests_descripcion === 'GENERADO'
                  ) {
                    this.ocultarEs = 'no';
                    this.CabeceraForms.get('cab_doc_secarga')?.patchValue(true);
                  }

                  if (
                      this.estadoSeguimiento.ests_descripcion === 'FIRMADO'
                      || this.estadoSeguimiento.ests_descripcion === 'USUARIOS ENTREGADOS'
                      || this.estadoSeguimiento.ests_descripcion === 'CAPACITACIÓN'
                  ) {
                    this.ocultarEs = 'no';
                    this.CabeceraForms.get('cab_doc_secarga')?.patchValue(false);
                  }

                  this.CabeceraForms.get('cli_con_id')?.patchValue(tracks['data']);
                  setTimeout(() => {
                    this.AbrirModalAgregarEditar(1);
                  }, 0);
                }
              );
              // this.ListarElementos(1);
              // this.CerrarAgregarEditarElemento();
              // this.EncerarComponentes();
              // this.TextoFiltro.patchValue('');
              // this.alerta.RegistroAgregado();
            }
            else {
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
    }
  }

  /************************************** CABECERA ******************************************************** */
  public CabeceraForms = new FormGroup({
    cab_doc_id: new FormControl(0, Validators.required),
    cli_con_id: new FormControl(0, Validators.required),
    cab_doc_gestorsubeid: new FormControl(0, Validators.required),
    cab_doc_aprobado: new FormControl(true),
    cab_doc_observacion: new FormControl('', Validators.required),
    cab_doc_fecha_in: new FormControl(this.fecha(), Validators.required),
    cab_doc_fecha_up: new FormControl(this.fecha(), Validators.required),
    cab_doc_tipo: new FormControl(''),
    cab_doc_tipoSelecionado: new FormControl('', Validators.required),
    cab_doc_esactivo: new FormControl(true),
    cab_doc_secarga: new FormControl(true)
  });

  CabeceraInfoForms = new FormGroup({
    observacion: new FormControl('')
  });

  ResetCabeceraInfoForms() {
    this.CabeceraInfoForms.reset({
      observacion: '',
    })
  }

  evitarCambioCheckBox(event: Event) {
    event.preventDefault();
  }

  /************************************** DETALLE ******************************************************** */
  DetCabeceraInfoForms = new FormGroup({
    detobservacion: new FormControl('')
  });

  ResetDetCabeceraInfoForms() {
    this.DetCabeceraInfoForms.reset({
      detobservacion: '',
    })
  }

  /***************************************************************************************************** */
  fecha() {
    const fechaActual = new Date();
    const dia = fechaActual.getDate().toString().padStart(2, '0');
    const mes = (fechaActual.getMonth() + 1).toString().padStart(2, '0'); // Los meses son base 0, así que sumamos 1
    const anio = fechaActual.getFullYear().toString();

    // Formatea la fecha en "dd/MM/yyyy"
    return `${anio}-${mes}-${dia}`;
  }

  DetalleSuscripcionForms = new FormGroup({
    iddetsuscripcion: new FormControl(0, Validators.required),
    idsuscripcion: new FormControl(0, Validators.required),
    dsusdescripcion: new FormControl('', Validators.required),
    dsusprecio: new FormControl('', Validators.required),
    dsuscantidad: new FormControl(0, Validators.required),
    dsusfecha: new FormControl(this.fecha(), Validators.required),
    dsusesactivo: new FormControl(true),
  });

  TituloDetallesSuscripcion = '';
  AbrirModalDetallesSuscripcion(num: number) {
    if (num === 1) {
      this.TituloDetallesSuscripcion = 'Agregar';
    } else {
      this.TituloDetallesSuscripcion = 'Editar';
    }

    (<HTMLElement>(
      document.getElementById('ModalDetallesSuscripcion')
    )).classList.add('modal--show');
  }

  CerrarDetalleSuscripcion() {
    // this.TemporalDetallesSuscripcion = null;
    this.ResetDetallesSuscripcion();
    (<HTMLElement>(
      document.getElementById('ModalDetallesSuscripcion')
    )).classList.remove('modal--show');
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  EliminarElemento(elemento: string) {
    console.log(elemento);
    //const archivo:ArchivoEliminar={  url: 'E:\\bakendEquifax\\BackEndEquifax\\BackEndEquifax\\wwwroot\\Archivos\\' + elemento};
    const archivo: ArchivoEliminar = { url: elemento };
    console.log(archivo)
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        const archivo: ArchivoEliminar = { url: elemento };

        this.api.PostEliminarArchivoSubido(archivo).subscribe((x) => {
          this.eliminarDeLista(archivo.url);

          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.ClienteCForms.patchValue({
      cli_con_id: datos.cli_con_id,
      cont_id: datos.cont_id,
      ests_id: datos.ests_id,
      clicon_entrega_documentos_gestor: datos.clicon_entrega_documentos_gestor,
      clicon_entrega_documentos_coordinador: datos.clicon_entrega_documentos_coordinador,
      clicon_fecha_act: this.Fechas.fechaFormato(datos.clicon_fecha_act),
      clicon_fecha_desact: this.Fechas.fechaFormato(datos.clicon_fecha_desact),
      clicon_fecha_in: this.Fechas.fechaFormato(datos.clicon_fecha_in),
      clicon_fecha_mod: this.Fechas.fechaFormato(datos.clicon_fecha_mod),
      clicon_esactivo: datos.clicon_esactivo === '1' ? true : false,
    });
    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    let idges = this.route.snapshot.paramMap.get('idges');
    let per = this.route.snapshot.paramMap.get('per');
    //let conid = this.route.snapshot.paramMap.get('conid');
    let serv = this.route.snapshot.paramMap.get('serv');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let idgest = this.route.snapshot.paramMap.get('idgest');

    if (pnumerico && per && idges) {
      this.ResetClienteCForms();
      this.loading = false;

      this.itemBusqueda.patchValue('');
      this.txtBusqueda.patchValue('');

      this.TituloFormulario = '';
    } else if (pnumerico && per && serv && gesidg && idgest) {
      this.ResetClienteCForms();
      this.loading = false;

      this.itemBusqueda.patchValue('');
      this.txtBusqueda.patchValue('');

      this.TituloFormulario = '';
    } else {
      this.ResetClienteCForms();
      /************ variables de Contenido ********** */
      this.loading = false;

      this.itemBusqueda.patchValue('');
      this.txtBusqueda.patchValue('');

      this.TituloFormulario = '';

      this.ActDesControles(0);
    }
  
  }

  ResetearModalCabeceraDetalle() {
    this.CabeceraForms.reset({
      cab_doc_id: 0,
      cli_con_id: 0,
      cab_doc_gestorsubeid: 0,
      cab_doc_aprobado: true,
      cab_doc_observacion: '',
      cab_doc_fecha_in: this.fecha(),
      cab_doc_fecha_up: this.fecha(),
      cab_doc_tipo: '',
      cab_doc_tipoSelecionado: '',
      cab_doc_esactivo: true,
      cab_doc_secarga: true
    });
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

  ResetDetallesSuscripcion() {
    this.DetalleSuscripcionForms.reset({
      iddetsuscripcion: 0,
      idsuscripcion: 0,
      dsusdescripcion: '',
      dsusprecio: '',
      dsuscantidad: 0,
      dsusfecha: this.fecha(),
      dsusesactivo: true,
    });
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

    const ThGestor = document.getElementById(
      'ThGestor'
    ) as HTMLInputElement;

    const ThUltimoI = document.getElementById(
      'ThUltimoI'
    ) as HTMLInputElement;

    const ThEstado = document.getElementById(
      'ThEstado'
    ) as HTMLInputElement;

    ThGestor.style.color = '';
    ThUltimoI.style.color = '';
    ThEstado.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }

  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThGestor = document.getElementById(
      'ThGestor'
    ) as HTMLInputElement;

    const ThUltimoI = document.getElementById(
      'ThUltimoI'
    ) as HTMLInputElement;

    const ThEstado = document.getElementById(
      'ThEstado'
    ) as HTMLInputElement;

    if (this.FirltroPor === 'Gestor') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaSegClienteContrato.filter((elemento) => {
          return elemento.NombreGestor.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThGestor.style.color = 'red';
      } else {
        ThGestor.style.color = '';
      }
    }

    if (this.FirltroPor === 'U. Interactuar') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaSegClienteContrato.filter((elemento) => {
          return elemento.NombreUltimoInteractuar.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThUltimoI.style.color = 'red';
      } else {
        ThUltimoI.style.color = '';
      }
    }

    if (this.FirltroPor === 'Estado') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaSegClienteContrato.filter((elemento) => {
          return elemento.ests_descripcion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThEstado.style.color = 'red';
      } else {
        ThEstado.style.color = '';
      }
    }
  }

  VaciarFiltro() {
    const inputElement = document.getElementById(
      'TxtFiltro'
    ) as HTMLInputElement;
    const ThGestor = document.getElementById(
      'ThGestor'
    ) as HTMLInputElement;
    const ThUltimoI = document.getElementById(
      'ThUltimoI'
    ) as HTMLInputElement;
    const ThEstado = document.getElementById(
      'ThEstado'
    ) as HTMLInputElement;
    ThGestor.style.color = '';
    ThUltimoI.style.color = '';
    ThEstado.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }

  TituloSuscripcion = '';
  DetallesSuscripcion: DetalleDocumentosI[] = [];

  AbrirModalAgregarEditar(num: number) {
    this.TituloSuscripcion = num === 1 ? 'Agregar' : 'Editar';
    this.valorPasar = num; // Asegúrate de que el *ngIf se cumpla
    setTimeout(() => {
      const modal = document.getElementById('ModalAgregarEditarCabecera');
      if (modal) {
        modal.classList.add('modal--show');
      }
    }, 0);
  }

  //ModalEditarCabecera
  AbrirModalEditarCab(num: number) {
    this.TituloSuscripcion = num === 1 ? 'Agregar' : 'Editar';
    this.valorPasar = num; // Asegúrate de que el *ngIf se cumpla
    setTimeout(() => {
      const modal = document.getElementById('ModalEditarCabecera');
      if (modal) {
        modal.classList.add('modal--show');
      }
    }, 0);
  }

  TipoArchivo: any[] = [
    { id: 1, name: 'IMAGEN', value: '1' },
    { id: 2, name: 'PDF', value: '2' },
    { id: 3, name: 'EXCEL', value: '3' },
    { id: 4, name: 'VARIOS', value: '4' },
  ];

  form = new FormGroup({
    title: new FormControl(''),
    archivos: new FormControl([]), // ahora es un array de archivos
  });

  archivos: File[] = [];

  acceptMap: Record<string, string> = {
    IMAGEN: '.jpg,.jpeg,.png,.svg',
    PDF: '.pdf',
    EXCEL: '.xls,.xlsx,.csv',
    VARIOS: ''
  };

  // Devuelve el string que usará el input[type=file] en [attr.accept]
  get acceptForSeleccion(): string {
    const tipo = this.CabeceraForms.get('cab_doc_tipo')?.value;
    return this.acceptMap[tipo] ?? '';
  }

  // Limpia el input de archivos y la lista en memoria cuando cambie el tipo
  onTipoArchivoChange(fileInput: HTMLInputElement) {
    this.archivos = [];
    this.form.patchValue({ archivos: [] });
    this.listaArchivosTabla = [];
    if (fileInput) fileInput.value = '';
  }

  LeerArchivos(event: any): void {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (!files || files.length === 0) return;

    const accept = this.acceptForSeleccion;
    const allowed = new Set(
      (accept || '')
      .split(',')
      .map(s => s.trim().toLowerCase())
      .filter(Boolean)
    );

    const validos: File[] = [];
    const rechazados: string[] = [];

    // Si no hay restricción (VARIOS), acepta todo
    const sinRestriccion = allowed.size === 0;

    Array.from(files).forEach(f => {
      const ext = '.' + (f.name.split('.').pop() || '').toLowerCase();
      if (sinRestriccion || allowed.has(ext)) {
        validos.push(f);
      } else {
        rechazados.push(f.name);
      }
    });

    this.archivos = validos;
    this.form.patchValue({ archivos: this.archivos });
    this.form.get('archivos')!.updateValueAndValidity();

    if (rechazados.length) {
      this.alerta.ErrorEnLaPeticion(
        `Los siguientes archivos no coinciden con el tipo seleccionado (${this.CabeceraForms.get('cab_doc_tipo')?.value}):\n- ${rechazados.join('\n- ')}`
      );
    }
  }
  
  limpiarArchivos() {

  }

  subirArchivos() {
    const archivoControl = this.form.get('archivos');
    if (archivoControl) {
      const archivos = archivoControl.value as File[];
      if (archivos && archivos.length > 0) {
        this.api.PostSubirArchivos(archivos).subscribe((respuesta) => {
          if (respuesta.exito === 1) {
            const valorseleccionado: string = this.CabeceraForms.get('cab_doc_tipo')?.value;
            this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(Number(this.Usuario.ges_id));
            if (this.CabeceraForms.get('cab_doc_tipoSelecionado')) {
              this.CabeceraForms.get('cab_doc_tipoSelecionado')?.patchValue(valorseleccionado);
            }
            this.listaArchivosTabla = respuesta.data.map((url: string) => ({
              nombre: this.obtenerNombresDeArchvio(url),
              url,
              observacion: '',
              extension: this.obtenerExtensionDeArchvio(url),
              estado: '1'
            }));
            this.alerta.ArchivoCargado();
          } else {
            this.alerta.ErrorEnLaOperacion();
          }
        });
      } else {
        this.alerta.ErrorEnLaPeticion('No hay archivos para subir');
      }

    }
  }

  EditarSuscripcionDetalle(datos: DetalleDocumentosI) {
    this.DetalleSuscripcionForms.get('dsusesactivo')!.setValue(
      datos.det_doc_esactivo === '1' ? true : false
    );
    this.AbrirModalDetallesSuscripcion(2);
  }

  GuardarCabeceraDetalle(datos: any) {
    let listaParaGuardar: DetalleDocumentosI[] = [];
    let cab: CabeceraDocumentos;
    let v: number = 0;
    let id: number = 0;
    if (this.CabeceraDocInf)
    {
      const pnumerico = this.route.snapshot.paramMap.get('pnumerico');
      v = Number(pnumerico);
      id = this.CabeceraDocInf.cab_doc_id;
    }
    else
    {

    }

    if (this.ocultarEs === 'no') {
      listaParaGuardar = this.listaArchivosTabla.map(item => ({
        det_doc_ruta: item.url,
        det_doc_nombre: item.nombre,
        det_doc_observacion: item.observacion === "" ? null : item.observacion,
        det_doc_extension: item.extension,
        det_doc_esactivo: item.estado
      }));
      cab =
      {
        cab_doc_id: id === 0 ? 0 : id,
        cli_con_id: this.CabeceraForms.get('cli_con_id').value,
        cab_doc_gestorsubeid: this.CabeceraForms.get('cab_doc_gestorsubeid').value,
        cab_doc_aprobado: this.CabeceraForms.get('cab_doc_aprobado').value === true ? '1' : '0',
        cab_doc_observacion: this.CabeceraForms.get('cab_doc_observacion').value,
        cab_doc_tipo: this.CabeceraForms.get('cab_doc_tipo').value,
        cab_doc_esactivo: this.CabeceraForms.get('cab_doc_esactivo').value === true ? '1' : '0',
        cab_doc_secarga: this.CabeceraForms.get('cab_doc_secarga').value === true ? '1' : '0',
        contid: Number(this.route.snapshot.paramMap.get('contid')) === 0 ? v : Number(this.route.snapshot.paramMap.get('contid')),
        detalles: listaParaGuardar
      };
    } else {
      listaParaGuardar = [];
      cab =
      {
        cab_doc_id: id === 0 ? 0 : id,
        cli_con_id: this.CabeceraForms.get('cli_con_id').value,
        cab_doc_gestorsubeid: this.CabeceraForms.get('cab_doc_gestorsubeid').value,
        cab_doc_aprobado: this.CabeceraForms.get('cab_doc_aprobado').value === true ? '1' : '0',
        cab_doc_observacion: this.CabeceraForms.get('cab_doc_observacion').value,
        cab_doc_tipo: this.CabeceraForms.get('cab_doc_tipo').value,
        cab_doc_esactivo: this.CabeceraForms.get('cab_doc_esactivo').value === true ? '1' : '0',
        cab_doc_secarga: 'N',
        contid: Number(this.route.snapshot.paramMap.get('contid')) === 0 ? v : Number(this.route.snapshot.paramMap.get('contid')),
        detalles: listaParaGuardar
      };
    }
    this.api
      .PostCD(cab)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarModalesGuardar();
            this.ListarElementos(1);
            this.CerrarAgregarEditarElemento();
            this.EncerarComponentes();
            this.TextoFiltro.patchValue('');
            this.alerta.RegistroAgregado();
          }
          else {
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
  }

  pdfSrc: string | undefined;
  TituloFormularioAgregarCabecera = '';
  esExcel = (tipo: string) => ['xls', 'xlsx', 'csv'].includes((tipo || '').toLowerCase());
  abrirPDF(ruta: string | undefined, datos: any, obsdet?: string) {
    if (ruta && datos) {
      this.pdfSrc = ruta;
      this.CabeceraInfoForms.patchValue({
        observacion: datos.observacion || '',
      });
      this.DetCabeceraInfoForms.patchValue({
        detobservacion: (obsdet ?? datos.detobservacion ?? '')
      });
      console.log(this.pdfSrc);
      this.AbrirModalPreview(this.pdfSrc, 1);
    }
  }

  bTipo: string = "";
  nombreArchivo = '';

  AbrirModalPreview(ruta: string, num: number) {
    this.bTipo = this.obtenerExtensionDeArchvio(ruta)?.toLowerCase();
    this.nombreArchivo = this.obtenerNombreDeArchivo(ruta);
    if (num == 0) {
      this.TituloFormularioAgregarCabecera = 'Agregar';
    } else {
      this.TituloFormularioAgregarCabecera = 'Editar';
    }

    setTimeout(() => {
      const modal = document.getElementById('ModalPreview');
      if (modal) {
        modal.classList.add('modal--show');
      }
    }, 0);
  }

  private obtenerNombreDeArchivo(url: string): string {
    try {
      const clean = url.split('?')[0].split('#')[0];
      return decodeURIComponent(clean.substring(clean.lastIndexOf('/') + 1));
    } catch { return ''; }
  }

  descargarArchivo() {
    if (!this.pdfSrc) { return; }

    // Opción 1: descarga directa con <a download> (simple y rápido)
    const a = document.createElement('a');
    a.href = this.pdfSrc;
    a.target = '_blank';
    a.download = this.nombreArchivo || `archivo.${this.bTipo || 'xlsx'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  abrirObservacion(datos: any) {
    if (datos) {
      if (datos.ests_descripcion === "CORREGIR INFORMACIÓN") {
        this.CabeceraInfoForms.patchValue({
          observacion: datos.observacion || '',
        });
        this.AbrirModalObservacionPreview2(1);
      } else {
        this.CabeceraInfoForms.patchValue({
          observacion: datos.observacion || '',
        });
        this.AbrirModalObservacionPreview(1);
      }

    }
  }

  AbrirModalObservacionPreview(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarCabecera = 'Agregar';
    } else {
      this.TituloFormularioAgregarCabecera = 'Editar';
    }

    setTimeout(() => {
      const modal = document.getElementById('ModalPreviewObsInfo');
      if (modal) {
        modal.classList.add('modal--show');
      }
    }, 0);
  }

  AbrirModalObservacionPreview2(num: number) {
    if (num == 0) {
      this.TituloFormularioAgregarCabecera = 'Agregar';
    } else {
      this.TituloFormularioAgregarCabecera = 'Editar';
    }

    setTimeout(() => {
      const modal = document.getElementById('ModalPreviewObsInfo2');
      if (modal) {
        modal.classList.add('modal--show');
      }
    }, 0);
  }

  VerContrato() {
    (<HTMLElement>document.getElementById('ModalContrato')).classList.add(
      'modal--show'
    );
  }

  // ****************************************** CONTROLES - MODAL *****************************************************************  
  EditarContrato(datos: any) {
    console.log(datos.cont_id);
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');  
    let per = this.route.snapshot.paramMap.get('per');
    let idges = this.route.snapshot.paramMap.get('idges');
    let serv = this.route.snapshot.paramMap.get('serv');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let idgest = this.route.snapshot.paramMap.get('idgest');

    if(pnumerico && per && serv && gesidg && idgest) {
      this.router.navigate([
        '/contratos/contratosgenerados',
        datos.cont_id,
        datos.per_identificacion,
        datos.contrato.serv_id,
        datos.contrato.cont_gestorquegenera,
        datos.contrato.cont_idgestion
      ]);
    } else if (pnumerico && per && idges) {
      this.router.navigate([
        '/contratos/contratosgenerados',
        datos.cont_id,
        datos.per_identificacion,
        datos.contrato.serv_id,
        datos.contrato.cont_gestorquegenera
      ]);
    }
  }

  // ****************************************** CONTROLES *****************************************************************
  CambiarEstado() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');  
    let per = this.route.snapshot.paramMap.get('per');
    let idges = this.route.snapshot.paramMap.get('idges');
    let serv = this.route.snapshot.paramMap.get('serv');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let idgest = this.route.snapshot.paramMap.get('idgest');
    
    if (pnumerico && per && idges) {
      this.TituloFormulario = 'Agregar';
      this.ListarEstadoSeguimientos();
      this.ListarGestores();
      this.ClienteCForms.get('cont_id')?.patchValue(Number(pnumerico));
      this.recuperarClicnotrato(this.ClienteCForms.get('cont_id')?.value);

      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.patchValue(Number(idges));
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.patchValue(Number(this.Usuario.ges_id));
      this.ClienteCForms.get('ges_id_interactua')?.patchValue(Number(this.Usuario.ges_id));
    } else if (pnumerico && per && serv && gesidg && idgest) {
      this.TituloFormulario = 'Agregar'
      this.ListarEstadoSeguimientos();
      this.ListarGestores();
      this.ClienteCForms.get('cont_id')?.patchValue(Number(pnumerico));
      this.recuperarClicnotrato(this.ClienteCForms.get('cont_id')?.value);

      this.ClienteCForms.get('clicon_entrega_documentos_gestor')?.patchValue(Number(gesidg));
      this.ClienteCForms.get('clicon_entrega_documentos_coordinador')?.patchValue(Number(this.Usuario.ges_id));
      this.ClienteCForms.get('ges_id_interactua')?.patchValue(Number(this.Usuario.ges_id));
    }

  }

  CerrarModalContrato() {
    (<HTMLElement>document.getElementById('ModalContrato')).classList.remove(
      'modal--show'
    );
  }

  CerrarModales() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    let per = this.route.snapshot.paramMap.get('per');
    let idges = this.route.snapshot.paramMap.get('idges');
    let contid = this.route.snapshot.paramMap.get('contid');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let perid = this.route.snapshot.paramMap.get('perid');
    let gesid = this.route.snapshot.paramMap.get('gesid');
    let idgest = this.route.snapshot.paramMap.get('idgest');
    let ruc = this.route.snapshot.paramMap.get('ruc');
    let serv = this.route.snapshot.paramMap.get('serv');

    if (this.CabeceraForms.invalid === true) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);

    } else {

    }
    const modalPreview = document.getElementById('ModalPreview');

    if (contid && ruc && perid && gesid) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      this.router.navigate(['/inicio']);
    }
    else if (pnumerico && per && serv && gesidg && idgest) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      this.router.navigate(['/inicio']);
    } else if (contid && gesidg) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (pnumerico && per && idges) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (modalPreview) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      modalPreview.classList.remove('modal--show');
    }
    else {
      this.CerrarAgregarEditarElemento();
      this.TextoFiltro.patchValue('');
    }
    
  }

  CerrarModalesGuardar() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    let per = this.route.snapshot.paramMap.get('per');
    let idges = this.route.snapshot.paramMap.get('idges');
    let contid = this.route.snapshot.paramMap.get('contid');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let perid = this.route.snapshot.paramMap.get('perid');
    let gesid = this.route.snapshot.paramMap.get('gesid');
    let idgest = this.route.snapshot.paramMap.get('idgest');
    let ruc = this.route.snapshot.paramMap.get('ruc');
    let serv = this.route.snapshot.paramMap.get('serv');

    if (this.CabeceraForms.invalid === true) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);

    } else {

    }
    const modalPreview = document.getElementById('ModalPreview');

    if (contid && ruc && perid && gesid) {
      this.router.navigate(['/inicio']);
    }
    else if (pnumerico && per && serv && gesidg && idgest) {
      this.router.navigate(['/inicio']);
    } else if (contid && gesidg) {
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (pnumerico && per && idges) {
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (modalPreview) {
      modalPreview.classList.remove('modal--show');
    }
    else {
      this.CerrarAgregarEditarElemento();
      this.TextoFiltro.patchValue('');
    }
    
  }

  cerrarModalesEGuardar() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    let per = this.route.snapshot.paramMap.get('per');
    let idges = this.route.snapshot.paramMap.get('idges');
    let contid = this.route.snapshot.paramMap.get('contid');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let perid = this.route.snapshot.paramMap.get('perid');
    let gesid = this.route.snapshot.paramMap.get('gesid');
    let idgest = this.route.snapshot.paramMap.get('idgest');
    let ruc = this.route.snapshot.paramMap.get('ruc');
    let serv = this.route.snapshot.paramMap.get('serv');

    const modalPreview = document.getElementById('ModalEditarCabecera');
    if (contid && ruc && perid && gesid) {
      this.router.navigate(['/inicio']);
    }
    else if (pnumerico && per && serv && gesidg && idgest) {
      this.router.navigate(['/inicio']);
    } else if (contid && gesidg) {
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (pnumerico && per && idges) {
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (modalPreview) {
      modalPreview.classList.remove('modal--show');
    }
    else {
      this.CerrarAgregarEditarElemento();
      this.TextoFiltro.patchValue('');
    }
  }

  cerrarModalesE() {
    let pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    let per = this.route.snapshot.paramMap.get('per');
    let idges = this.route.snapshot.paramMap.get('idges');
    let contid = this.route.snapshot.paramMap.get('contid');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');
    let perid = this.route.snapshot.paramMap.get('perid');
    let gesid = this.route.snapshot.paramMap.get('gesid');
    let idgest = this.route.snapshot.paramMap.get('idgest');
    let ruc = this.route.snapshot.paramMap.get('ruc');
    let serv = this.route.snapshot.paramMap.get('serv');

    const modalPreview = document.getElementById('ModalEditarCabecera');
    if (contid && ruc && perid && gesid) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v)
      this.router.navigate(['/inicio']);
    }
    else if (pnumerico && per && serv && gesidg && idgest) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      this.router.navigate(['/inicio']);
    } else if (contid && gesidg) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (pnumerico && per && idges) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      this.router.navigate(['/contratos/contratosgenerados']);
    } else if (modalPreview) {
      const v = Number(this.CabeceraForms.get('cli_con_id')?.value);
      this.buscarCCE(v);
      modalPreview.classList.remove('modal--show');
    }
    else {
      this.CerrarAgregarEditarElemento();
      this.TextoFiltro.patchValue('');
    }
  }

  cerrarModales() {
    let contid = this.route.snapshot.paramMap.get('contid');
    let gesidg = this.route.snapshot.paramMap.get('gesidg');  
    let ruc = this.route.snapshot.paramMap.get('ruc');
    let perid = this.route.snapshot.paramMap.get('perid');
    let gesid = this.route.snapshot.paramMap.get('gesid');                                                                                                                               // primero remueve la clase si el modal existe
    const modalPreview = document.getElementById('ModalPreview');

    if (contid && ruc && perid && gesid) {
      this.router.navigate(['/inicio']);
    } else if (contid && gesidg) {
      this.router.navigate(['/contratos/contratosgenerados']);
    }
    else if (modalPreview) {
      modalPreview.classList.remove('modal--show');
    }
    else {
      this.CerrarAgregarEditarElemento();
      this.TextoFiltro.patchValue('');
    }
  }

  private mesesAbrev = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  private formatearFecha(d: Date): string {
    const dia = d.getDate().toString().padStart(2, '0');
    const mesAbrev = this.mesesAbrev[d.getMonth()];
    const anio = d.getFullYear();
    return `${dia}-${mesAbrev}-${anio}`;
  }

  esGenerado(estado: string | null | undefined): boolean {
    return (estado ?? '').trim().toUpperCase() === 'GENERADO';
  }

  esHoy(fecha: string | Date | null | undefined): boolean {
    if (!fecha) return false;

    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    // Normaliza fecha de entrada
    const fechaObj = new Date(fecha);
    const dia = fechaObj.getDate().toString().padStart(2, '0');
    const mes = meses[fechaObj.getMonth()];
    const anio = fechaObj.getFullYear();

    const fechaFormateada = `${dia}-${mes}-${anio}`;

    // Fecha actual formateada
    const hoy = new Date();
    const hoyFormateada = `${hoy.getDate().toString().padStart(2, '0')}
    -${meses[hoy.getMonth()]}-${hoy.getFullYear()}`;

    return fechaFormateada === hoyFormateada;
  }

  buscarCCE(v: number) {
    this.api
      .GetClienteContratoFracionadoFiltro(v.toString(), 10)
      .pipe(
        map((tracks) => {
          const datoR = tracks['data'];
          datoR.clicon_esactivo = '3';
          this.api
            .PutClienteContrato(datoR)
            .pipe(
              map((tracks) => {
                const exito = tracks['exito'];
                if (exito == 1) {
                  this.valorPasar = tracks['data'];
                  this.ListarElementos(1);
                  this.CerrarAgregarEditarElemento();
                  this.EncerarComponentes();
                  this.TextoFiltro.patchValue('');
                  //this.alerta.RegistroActualizado();
                }
                else {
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
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  banderaControldeCC = false;
  listaClienteContratos: number[] = [];
  
  recuperarClicnotrato(numero: number) {
    this.api
      .GetClienteContratoFracionadoFiltro(numero.toString(), 5)
      .pipe(
        map((tracks) => {
          const data = Array.isArray(tracks['data']) ? tracks.data : [];
          for (const item of data) {
            this.listaClienteContratos.push(item.ests_id)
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

  CerrarModalesInfo() {
    const modalPreviewObsInfo = document.getElementById('ModalPreviewObsInfo');
    const modalPreviewObsInfo2 = document.getElementById('ModalPreviewObsInfo2');
    if (modalPreviewObsInfo) {
      modalPreviewObsInfo.classList.remove('modal--show');
    }

    if (modalPreviewObsInfo2) {
      modalPreviewObsInfo2.classList.remove('modal--show');
    }
  }

  obtenerNombresDeArchvio(url: string): string {
    const partes = url.split('/');
    return partes[partes.length - 1];
  }

  obtenerExtensionDeArchvio(url: string): string {
    const partes = url.split('.');
    return partes[partes.length - 1];
  }

  listaArchivosTabla: ArchivoTabla[] = [];
  eliminarDeLista(url: string) {
    this.listaArchivosTabla = this.listaArchivosTabla.filter(item => item.url !== url);
  }

  getEstadoCheckbox(index: number): boolean {
    return this.listaArchivosTabla[index].estado === '1';
  }

  setEstadoCheckbox(index: number, event: Event) {
    const inputElement = event.target as HTMLInputElement;
    const valor = inputElement.checked;
    this.listaArchivosTabla[index].estado = valor ? '1' : '0';
    console.log(this.listaArchivosTabla[index].estado);
  }

  valor: any[] = [];
  cargarEstadosXRol(valor: string) {
    this.api
      .GetRolEstadoSeguimientoFracionadoFiltro(valor, 1)
      .pipe(
        map((tracks) => {
          this.valor = tracks['data'][0].detalle;
          console.log(this.valor)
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

  ListaEstadosRecuperados: any[] = [];
  DatosTemporalesBusquedaM: any[] = [];

  ListadoEstados(
    detalle: Array<{ ests_id: number; rol_estado_seguimiento_id?: number; rol_id?: number; rol_ests_observacion?: string }> = []
  ) {
    // Limpia listas
    this.ListaEstadosRecuperados = [];
    this.DatosTemporalesBusquedaM = [];

    this.Estados_Seguimiento.ListarElementos(0, 0)
      .pipe(
        map((resp: any) => {
          const datos: Array<{ ests_id: number; ests_descripcion?}> =
            Array.isArray(resp) ? resp : (resp?.data ?? []);

          // Indices por ID (numéricos)
          const idsDetalle = new Set<number>((detalle ?? []).map(d => Number(d.ests_id)));
          const detById = new Map<number, any>((detalle ?? []).map(d => [Number(d.ests_id), d]));

          // SOLO los estados cuyo est_id esté en 'detalle'
          const base = datos.filter(d => idsDetalle.has(Number(d.ests_id)));

          // Mapea manteniendo la descripción del catálogo y los datos del detalle
          this.ListaEstadosRecuperados = base.map(d => {
            const id = Number(d.ests_id);
            const det = detById.get(id);
            return {
              ests_id: id,
              ests_descripcion: d.ests_descripcion ?? d.ests_descripcion ?? ''
            };
          });
          // (si necesitas la copia temporal)
          this.DatosTemporalesBusquedaM = this.ListaEstadosRecuperados.map(x => ({ ...x }));
          return this.ListaEstadosRecuperados;
        })
      )
    .subscribe();
  }

  LlamarCabeceraDocumento(valor: any) {
    console.log(valor);
    this.ListarGestores();
    const pnumerico = this.route.snapshot.paramMap.get('pnumerico');
    const per = this.route.snapshot.paramMap.get('per');
    const idges = this.route.snapshot.paramMap.get('idges');
    const serv = this.route.snapshot.paramMap.get('serv');
    const gesidg = this.route.snapshot.paramMap.get('gesidg');
    const idgest = this.route.snapshot.paramMap.get('idgest');

    if (pnumerico && per && idges) {
      this.getBuscarES(valor.ests_id, 1)
        .subscribe((res) => {
          this.estadoSeguimiento = res['data'];
          if
            (
            this.estadoSeguimiento.ests_descripcion === 'SIN GENERAR'
            || this.estadoSeguimiento.ests_descripcion === 'DOCUMENTOS INCORRECTOS'
            || this.estadoSeguimiento.ests_descripcion === 'FALTA DOCUMENTOS'
            || this.estadoSeguimiento.ests_descripcion === 'DOCUMENTOS ENVIADOS'
            || this.estadoSeguimiento.ests_descripcion === 'NO APRUEBA EQUIFAX'
            || this.estadoSeguimiento.ests_descripcion === 'APRUEBA EQUIFAX'
            || this.estadoSeguimiento.ests_descripcion === 'LLAMADA DE BIENVENIDA') {
            this.ocultarEs = 'si';
            this.CabeceraForms.get('cab_doc_tipoSelecionado')?.patchValue('NINGUNO');
            this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(valor.ges_id_interactua);
          }
          if(this.estadoSeguimiento.ests_descripcion === 'CORREGIR INFORMACIÓN') {
            this.ocultarEs = 'si';
            this.CabeceraForms.get('cab_doc_tipoSelecionado')?.patchValue('NINGUNO');
            this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(valor.ges_id_interactua);
            this.api
              .GetContratoFiltrarContratoXEstadoSegRecUnico(
                this.ClienteCForms.get('cli_con_id')?.value.toString(), this.tipoNum)
              .pipe(
                map((tracks) => {
                  this.contratoRecuperadoSeg = tracks['data'];
                  console.log(this.contratoRecuperadoSeg)
                  if (this.contratoRecuperadoSeg.ests_descripcion === 'CORREGIR INFORMACIÓN') {            
                    const calificacion = this.contratoRecuperadoSeg.calif_calificacion ?? '-';
                    const ruc = this.contratoRecuperadoSeg.cont_ruc ?? '-';
                    const razonSocial = this.contratoRecuperadoSeg.cont_razonsocial ?? '-';
                    const representante = this.contratoRecuperadoSeg.infosri_nombrereplegal ?? '-';
                    const cedulaRep = this.contratoRecuperadoSeg.infosri_cedulareplegal ?? '-';
                    const actividad = this.contratoRecuperadoSeg.cont_actividadcomercial ?? '-';
                    const contactos = this.contratoRecuperadoSeg.cont_contactos ?? '-';
                    const email = this.contratoRecuperadoSeg.cont_correos ?? '-';
                    //const tipoPlan = this.contratoRecuperado.planserv_descripcion ?? '-';
                    const tipoPlan = this.contratoRecuperadoSeg.cont_tipo_plan ?? '-';
                    const plan = this.contratoRecuperadoSeg.productoNombre + ' # de consultas ' + 
                    this.contratoRecuperadoSeg.cont_consultas + ' al mes $' 
                    + this.contratoRecuperadoSeg.cont_precio + ' + IVA' + ' EXCEPCIÓN DE ZONA APROBADA POR MIGUEL ARCOS';
                    const formaPago = this.contratoRecuperadoSeg.formaPago ?? '-';
                    const lead = this.contratoRecuperadoSeg.lead ?? '-';
                    const direccion = this.contratoRecuperadoSeg.cont_direccion ?? '-';

                    const mensaje = `
                      Buenos días, por favor ayúdeme generando un contrato:
                      Experto con calificación: ${calificacion}
                      RUC: ${ruc}
                      Razón social: ${razonSocial}
                      Representante legal: ${representante}
                      Cédula rep. legal: ${cedulaRep}
                      Actividad Comercial: ${actividad}
                      Contactos: ${contactos}
                      Email: ${email}
                      Tipo de Plan: ${tipoPlan}
                      Plan a contratar: ${plan}
                      Forma de Pago: ${formaPago}
                      Dirección: ${direccion}
                      Lead: ${lead}
                    `;
                    
                    this.CabeceraForms.get('cab_doc_observacion')?.patchValue(mensaje);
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
          if (
            this.estadoSeguimiento.ests_descripcion === 'GENERADO'
          ) {
            this.ocultarEs = 'no';
            this.CabeceraForms.get('cab_doc_secarga')?.patchValue(true);
          }

          if (
            this.estadoSeguimiento.ests_descripcion === 'FIRMADO'
            || this.estadoSeguimiento.ests_descripcion === 'USUARIOS ENTREGADOS'
            || this.estadoSeguimiento.ests_descripcion === 'CAPACITACIÓN'
          ) {
            this.ocultarEs = 'no';
            this.CabeceraForms.get('cab_doc_secarga')?.patchValue(false);
          }

          this.buscarCabecera(valor.cli_con_id, 1);
          setTimeout(() => {
            this.AbrirModalEditarCab(2);
          }, 0);
        }
      );
    } else if (pnumerico && per && serv && gesidg && idgest) {
        this.getBuscarES(valor.ests_id, 1)
        .subscribe((res) => {
          this.estadoSeguimiento = res['data'];
          if
            (
            this.estadoSeguimiento.ests_descripcion === 'SIN GENERAR'
            || this.estadoSeguimiento.ests_descripcion === 'DOCUMENTOS INCORRECTOS'
            || this.estadoSeguimiento.ests_descripcion === 'FALTA DOCUMENTOS'
            || this.estadoSeguimiento.ests_descripcion === 'DOCUMENTOS ENVIADOS'
            || this.estadoSeguimiento.ests_descripcion === 'NO APRUEBA EQUIFAX'
            || this.estadoSeguimiento.ests_descripcion === 'APRUEBA EQUIFAX'
            || this.estadoSeguimiento.ests_descripcion === 'LLAMADA DE BIENVENIDA') {
            this.ocultarEs = 'si';
            this.CabeceraForms.get('cab_doc_tipoSelecionado')?.patchValue('NINGUNO');
            this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(valor.ges_id_interactua);
          }
          if(this.estadoSeguimiento.ests_descripcion === 'CORREGIR INFORMACIÓN') {
            this.ocultarEs = 'si';
            this.CabeceraForms.get('cab_doc_tipoSelecionado')?.patchValue('NINGUNO');
            this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(valor.ges_id_interactua);

                        this.api
              .GetContratoFiltrarContratoXEstadoSegRecUnico(
                this.ClienteCForms.get('cli_con_id')?.value.toString(), this.tipoNum)
              .pipe(
                map((tracks) => {
                  this.contratoRecuperadoSeg = tracks['data'];
                  console.log(this.contratoRecuperadoSeg)
                  if (this.contratoRecuperadoSeg.ests_descripcion === 'CORREGIR INFORMACIÓN') {            
                    const calificacion = this.contratoRecuperadoSeg.calif_calificacion ?? '-';
                    const ruc = this.contratoRecuperadoSeg.cont_ruc ?? '-';
                    const razonSocial = this.contratoRecuperadoSeg.cont_razonsocial ?? '-';
                    const representante = this.contratoRecuperadoSeg.infosri_nombrereplegal ?? '-';
                    const cedulaRep = this.contratoRecuperadoSeg.infosri_cedulareplegal ?? '-';
                    const actividad = this.contratoRecuperadoSeg.cont_actividadcomercial ?? '-';
                    const contactos = this.contratoRecuperadoSeg.cont_contactos ?? '-';
                    const email = this.contratoRecuperadoSeg.cont_correos ?? '-';
                    //const tipoPlan = this.contratoRecuperado.planserv_descripcion ?? '-';
                    const tipoPlan = this.contratoRecuperadoSeg.cont_tipo_plan ?? '-';
                    const plan = this.contratoRecuperadoSeg.productoNombre + ' # de consultas ' + 
                    this.contratoRecuperadoSeg.cont_consultas + ' al mes $' 
                    + this.contratoRecuperadoSeg.cont_precio + ' + IVA' + ' EXCEPCIÓN DE ZONA APROBADA POR MIGUEL ARCOS';
                    const formaPago = this.contratoRecuperadoSeg.formaPago ?? '-';
                    const lead = this.contratoRecuperadoSeg.lead ?? '-';
                    const direccion = this.contratoRecuperadoSeg.cont_direccion ?? '-';

                    const mensaje = `
                      Buenos días, por favor ayúdeme generando un contrato:
                      Experto con calificación: ${calificacion}
                      RUC: ${ruc}
                      Razón social: ${razonSocial}
                      Representante legal: ${representante}
                      Cédula rep. legal: ${cedulaRep}
                      Actividad Comercial: ${actividad}
                      Contactos: ${contactos}
                      Email: ${email}
                      Tipo de Plan: ${tipoPlan}
                      Plan a contratar: ${plan}
                      Forma de Pago: ${formaPago}
                      Direccion: ${direccion}
                      Lead: ${lead}
                    `;
                    
                    this.CabeceraForms.get('cab_doc_observacion')?.patchValue(mensaje);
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
          if (
            this.estadoSeguimiento.ests_descripcion === 'GENERADO'
          ) {
            this.ocultarEs = 'no';
            this.CabeceraForms.get('cab_doc_secarga')?.patchValue(true);
          }

          if (
            this.estadoSeguimiento.ests_descripcion === 'FIRMADO'
            || this.estadoSeguimiento.ests_descripcion === 'USUARIOS ENTREGADOS'
            || this.estadoSeguimiento.ests_descripcion === 'CAPACITACIÓN'
          ) {
            this.ocultarEs = 'no';
            this.CabeceraForms.get('cab_doc_secarga')?.patchValue(false);
          }
          this.buscarCabecera(valor.cli_con_id, 1);
          setTimeout(() => {
            this.AbrirModalEditarCab(2);
          }, 0);
        }
      );
    }
  }

  //CabeceraR:Cabercera_DocumentosI;
  buscarCabecera(valor: number, tipo: number) {
    if (tipo === 1) {
      this.api.GetCDLFiltro(valor.toString(), tipo).subscribe((res) => {
        this.CabeceraDocInf = res['data'];
        console.log(this.CabeceraDocInf);
        this.CabeceraForms.get('cab_doc_id')?.patchValue(this.CabeceraDocInf.cab_doc_id);
        this.CabeceraForms.get('cli_con_id')?.patchValue(this.CabeceraDocInf.cli_con_id);
        this.CabeceraForms.get('cab_doc_observacion')?.patchValue(this.CabeceraDocInf.cab_doc_observacion);
        this.CabeceraForms.get('cab_doc_gestorsubeid')?.patchValue(this.CabeceraDocInf.cab_doc_gestorsubeid);
      });

    }

  }

}

interface ArchivoTabla {
  nombre: string;
  url: string;
  observacion: string;
  extension: string;
  estado: string
}