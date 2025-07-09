import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, forkJoin, map, min, of } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { ApiService } from 'src/app/service/api.service';
import { ResultadoGestorI, ResultadoMenuI, ResultadoPermisosI, ResultadoServicioI } from 'src/app/Modelos/login.interface';
import { ContratoI, CorreoI, GestorI, PersonaI, TelefonoI, Tipo_LeadI, 
  GestionarPropioContrato, Persona_Gestor_ServicioI } from 'src/app/Modelos/response.interface';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-contrato',
  templateUrl: './contrato.component.html',
  styleUrl: './contrato.component.css'
})

export class ContratoComponent implements OnInit {
  constructor(
    private api: ApiService, 
    private alerta: Alertas, 
    public Fechas: Fechas,
    private route: ActivatedRoute,
    public validar: TipoDeTexto,
    private router: Router
  ) {}

  ngOnInit(): void {
    let per = this.route.snapshot.paramMap.get('per');
    let ges = this.route.snapshot.paramMap.get('ges');
    let ultges = this.route.snapshot.paramMap.get('ultges');

    this.ListarPersonas()
    this.ListarTipoLead();
    this.ListarGestores();
    this.ContratoForms.get('per_id')?.valueChanges.subscribe((per_id) => {
      if (per_id) {
        this.CargarDatosPersona(per_id);  // llama al método con el id de la persona
      }
    });

    if (per && ges && ultges) {
      this.TituloFormulario = 'Agregar'
      this.ContratoForms.get('per_id')?.patchValue(Number(per));
      this.ContratoForms.get('cont_gestorquegenera')?.patchValue(Number(ges));
      this.ContratoForms.get('cont_idgestion')?.patchValue(Number(ultges));
    } else {
      this.TituloFormulario = '';
      this.ListarElementos(1);
    }
    
  }

  PaginaEstilo: string = '';
  Animacion() {}

  cambiarPestana(pestana: string) {
    this.pestanaActiva = pestana;
    this.resetSeleccionados();
  }

  get telefonosFormArray(): FormArray {
    return this.ContratoForms.get('telefonos') as FormArray;
  }

  get correosFormArray(): FormArray {
    return this.ContratoForms.get('correos') as FormArray;
  }

  obtenerSeleccionadosC() {
    this.resultado = this.ListaTelefonos.filter((_, i) => this.telefonosFormArray.at(i).value.seleccionado).map(t => t.telf_numero).join(', ');
    this.resultado2 = this.ListaCorreos.filter((_, i) => this.correosFormArray.at(i).value.seleccionado).map(c => c.cor_mail).join(', ');
    this.ContratoForms.get('cont_contactos')?.patchValue(this.resultado);
    this.ContratoForms.get('cont_correos')?.patchValue(this.resultado2);
    this.ContratoForms.get('cont_gestorquegenera')?.patchValue(Number(this.Usuario.ges_id));

    console.log('Formulario actual:', this.ContratoForms.value);
  }

  ExpertosCalificacion: any[] = [
    { id: 1, name: 'Experto nivel 1', value:'1'},
    { id: 2, name: 'Experto nivel 2', value:'2'},
    { id: 3, name: 'Experto nivel 3', value:'3'},
  ];

  ServicioGestor: any[] = [];
  TodasServicios: number[] = [];
  ListaGestor: GestorI[] = [];
  ListaContrato: any[] = [];
  ListaPersonas: PersonaI[] = [];
  ListaTiposLead: Tipo_LeadI[] = [];
  ListaTelefonos: TelefonoI[] = [];
  ListaCorreos: CorreoI[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;  
  Servicio: ResultadoServicioI[] = this.permisos.servicio;
  MenuAcceso: ResultadoMenuI[] = this.permisos.menu;  
  PaginaActual: ResultadoMenuI = this.MenuAcceso.find((elemento) => {
    return elemento.men_url === 'contrato';
  }) as ResultadoMenuI;
  Rol: string = this.Usuario.ges_rol;

  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);

  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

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

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Identificacion',
    'Nombre',
    'Nombre Incompleto',
    'Estado',
  ];

  ParametrosEstado: any[] = [
    { name: 'Activo', value: 1 },
    { name: 'Inactivo', value: 0 },
    // { name: 'Eliminados', value: 3 },
  ];

  itemBusqueda = new FormControl('', [ Validators.required ]);
  txtBusqueda = new FormControl('', [ Validators.required ]);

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


  // ****************************************** CONTROLES *****************************************************************

  BuscarForms = new FormGroup({
    identificacion: new FormControl('', Validators.required),
    nombres_persona: new FormControl('', Validators.required),
    actividad_comercial: new FormControl('', Validators.required),
    gestor: new FormControl(0, Validators.required),
  });

  ResetBuscarForms() {
    this.BuscarForms.reset({
      identificacion: '',
      nombres_persona: '',
      actividad_comercial: '',
      gestor: 0
    });
  }

  Generar(datos: any) {
    this.router.navigate([
      '/clientecontrato',
      datos.cont_id,
      datos.cont_gestorquegenera
    ]);
  }

  ConsultarSeguimiento(datos: any) {
    this.router.navigate([
      '/contrato',
      datos.cont_id,
      datos.cont_gestorquegenera
    ]);
  }
  
  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaContrato = [];
      this.FraccionDatos = 0;
    }

    this.ListaContrato = [];
    this.loading = true;
    this.api
    .GetContratoFracionado(this.FraccionDatos, this.RangoDatos)
    .pipe(
      map((tracks) => {
        this.ListaContrato = tracks['data'];
        console.log(tracks['data']);
        this.DatosTemporalesBusqueda = tracks['data'];
        if (this.ListaContrato.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {
          this.loading = false;
          this.ContadorDatosGeneral = this.ListaContrato.length;
          this.FraccionarValores(
            this.ListaContrato,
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

  ListarTipoLead() {
    this.ListaTiposLead = [];
    this.api
      .GetTipo_LeadFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.ListaTiposLead = tracks['data'];
        }),
        catchError((error) => {
          this.loading = false;
          this.alerta.ErrorAlRecuperarElementos();
          throw new Error(error);
        })
      )
    .subscribe();
  }

  ListarPersonas()
  {
    this.ListaPersonas = [];
    this.api
    .GetPersonaFracionado(this.FraccionDatos, this.RangoDatos)
    .pipe(
      map((tracks) => {
        this.ListaPersonas = tracks['data'];
        if (this.ListaPersonas.length === 0) {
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

  ListarGestores()
  {
    this.ListaGestor = [];
    this.api
    .GetGestoresFracionado2(this.FraccionDatos, this.RangoDatos)
    .pipe(
      map((tracks) => {
        this.ListaGestor = tracks['data'];
        if (this. ListaGestor.length === 0) {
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

  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Identificacion') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaContrato = [];
    this.loading = true;

    this.api
    .GetContratoFracionadoFiltro(valor, tipo)
    .pipe(
      map((tracks) => {
        this.ListaContrato = tracks['data'];
        this.DatosTemporalesBusqueda = tracks['data'];
        if (this.ListaContrato.length === 0) {
          this.loading = false;
          this.alerta.NoExistenDatos();
        } else {
          this.loading = false;
          this.ContadorDatosGeneral = this.ListaContrato.length;
          this.FraccionarValores(
            this.ListaContrato,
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

  resultado: string = '';
  resultado2: string = '';
  pestanaActiva: string = 'telefonos';

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ContratoForms = new FormGroup({
    cont_id: new FormControl(0, Validators.required),
    per_id: new FormControl(0, Validators.required),
    tplea_id: new FormControl(0, Validators.required),
    cont_contactos: new FormControl(''),
    cont_correos: new FormControl(''),
    cont_direccion: new FormControl('', Validators.required),
    cont_expertenecalificacion: new FormControl(0, Validators.required),
    cont_actividadcomercial: new FormControl('', Validators.required),
    cont_formapago: new FormControl('', Validators.required),
    cont_gestorquegenera: new FormControl(0, Validators.required),
    cont_monto: new FormControl('', Validators.required),
    cont_razonsocial: new FormControl('', Validators.required),
    cont_referencia: new FormControl('', Validators.required),
    cont_ruc: new FormControl('', Validators.required),
    cont_tipoplan: new FormControl('', Validators.required),
    cont_idgestion: new FormControl(0),
    cont_fecha_act: new FormControl(this.Fechas.fecha()),
    cont_fecha_desact: new FormControl(this.Fechas.fecha()),
    cont_fecha_in: new FormControl(this.Fechas.fecha()),
    cont_fecha_mod: new FormControl(this.Fechas.fecha()),
    cont_esactivo: new FormControl(true),
    correos: new FormArray([]),
    telefonos: new FormArray([])
  });

  ResetContratoForms() {
    this.ContratoForms.reset({
      cont_id: 0,
      per_id: 0,
      tplea_id: 0,
      cont_contactos: '',
      cont_correos: '',
      cont_direccion: '',
      cont_expertenecalificacion: 0,
      cont_actividadcomercial: '',
      cont_formapago: '',
      cont_gestorquegenera: 0,
      cont_monto: '',
      cont_razonsocial: '',
      cont_referencia: '',
      cont_ruc: '',
      cont_tipoplan: '',
      cont_idgestion: 0,
      cont_fecha_act: this.Fechas.fecha(),
      cont_fecha_desact: this.Fechas.fecha(),
      cont_fecha_in: this.Fechas.fecha(),
      cont_fecha_mod: this.Fechas.fecha(),
      cont_esactivo: true,
      correos: [],
      telefonos: []
    });
  }

  ContratoFormsObj = new FormGroup({
    cont_id: new FormControl(0, Validators.required),
    cont_contactos: new FormControl(''),
    cont_correos: new FormControl(''),
  });

  ResetContratoFormsObj() {
    this.ContratoFormsObj.reset({
      cont_id: 0,
      cont_contactos: '',
      cont_correos: '',
    });
  }

  ActDesControles(num: number) {
    if(num === 0) { //inactivos
      this.ContratoForms.get('cont_id')?.disable()
      this.ContratoForms.get('per_id')?.disable()
      this.ContratoForms.get('tplea_id')?.disable()
      this.ContratoForms.get('cont_contactos')?.disable()
      this.ContratoForms.get('cont_correos')?.disable()
      this.ContratoForms.get('cont_direccion')?.disable()
      this.ContratoForms.get('cont_expertenecalificacion')?.disable()
      this.ContratoForms.get('cont_actividadcomercial')?.disable()
      this.ContratoForms.get('cont_formapago')?.disable()
      this.ContratoForms.get('cont_gestorquegenera')?.disable()
      this.ContratoForms.get('cont_monto')?.disable()
      this.ContratoForms.get('cont_razonsocial')?.disable()
      this.ContratoForms.get('cont_referencia')?.disable();
      this.ContratoForms.get('cont_ruc')?.disable()
      this.ContratoForms.get('cont_monto')?.disable()
      this.ContratoForms.get('cont_tipoplan')?.disable();
      this.ContratoForms.get('cont_idgestion')?.disable();
      this.ContratoForms.get('cont_fecha_act')?.disable()
      this.ContratoForms.get('cont_fecha_desact')?.disable()
      this.ContratoForms.get('cont_fecha_in')?.disable();
      this.ContratoForms.get('cont_fecha_mod')?.disable();
      this.ContratoForms.get('cont_esactivo')?.disable();
      this.ContratoFormsObj.get('cont_id')?.disable();
      this.ContratoFormsObj.get('cont_contactos')?.disable();
      this.ContratoFormsObj.get('cont_correos')?.disable();
    }

    if(num === 1) { //activos
      this.ContratoForms.get('cont_id')?.enable()
      this.ContratoForms.get('per_id')?.enable()
      this.ContratoForms.get('tplea_id')?.enable()
      this.ContratoForms.get('cont_contactos')?.enable()
      this.ContratoForms.get('cont_correos')?.enable()
      this.ContratoForms.get('cont_direccion')?.enable()
      this.ContratoForms.get('cont_expertenecalificacion')?.enable()
      this.ContratoForms.get('cont_actividadcomercial')?.enable()
      this.ContratoForms.get('cont_formapago')?.enable()
      this.ContratoForms.get('cont_gestorquegenera')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_razonsocial')?.enable()
      this.ContratoForms.get('cont_referencia')?.enable()
      this.ContratoForms.get('cont_ruc')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_tipoplan')?.enable()
      this.ContratoForms.get('cont_idgestion')?.enable()
      this.ContratoForms.get('cont_fecha_act')?.enable()
      this.ContratoForms.get('cont_fecha_desact')?.enable()
      this.ContratoForms.get('cont_fecha_in')?.enable()
      this.ContratoForms.get('cont_fecha_mod')?.enable()
      this.ContratoForms.get('cont_esactivo')?.enable()
    }

    if(num === 2) { //edicion
      this.ContratoForms.get('per_id')?.enable()
      this.ContratoForms.get('tplea_id')?.enable()
      this.ContratoForms.get('cont_contactos')?.enable()
      this.ContratoForms.get('cont_correos')?.enable()
      this.ContratoForms.get('cont_direccion')?.enable()
      this.ContratoForms.get('cont_expertenecalificacion')?.enable()
      this.ContratoForms.get('cont_actividadcomercial')?.enable()
      this.ContratoForms.get('cont_formapago')?.enable()
      this.ContratoForms.get('cont_gestorquegenera')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_razonsocial')?.enable()
      this.ContratoForms.get('cont_referencia')?.enable()
      this.ContratoForms.get('cont_ruc')?.enable()
      this.ContratoForms.get('cont_monto')?.enable()
      this.ContratoForms.get('cont_tipoplan')?.enable()
      this.ContratoForms.get('cont_esactivo')?.enable()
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
      this.TituloFormulario = 'Visualizar';
      this.ActDesControles(0);
    } 
  }

  CerrarAgregarEditarElemento() {
    let per = this.route.snapshot.paramMap.get('per');
    let ges = this.route.snapshot.paramMap.get('ges');
    let ultges = this.route.snapshot.paramMap.get('ultges');
    if (per && ges && ultges) {
      this.router.navigate(['/gestiones']);
    } else {
      this.EncerarComponentes();
      this.ListarElementos(1);
    }
  }

  GuardarObjeto(datos: any) {
    datos.per_id = Number(datos.per_id);
    datos.tplea_id = Number(datos.tplea_id);
    datos.cont_expertenecalificacion = Number(datos.cont_expertenecalificacion);
    datos.cont_gestorquegenera = datos.cont_gestorquegenera.toString();
    datos.cont_esactivo = datos.cont_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
      .PutContrato(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if(exito == 1){
            this.ListarElementos(1);
            this.CerrarAgregarEditarElemento();
            this.EncerarComponentes();
            this.TextoFiltro.patchValue('');
            this.alerta.RegistroActualizado();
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
      .PostContrato(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if(exito == 1) {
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
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  ActualizaEstado(elemento: ContratoI) {
    elemento.cont_esactivo = (
      elemento.cont_esactivo == '1' ? 0 : 1
    ).toString();
    this.api.PutContrato(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: ContratoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.cont_esactivo = '3';
        this.api.PutContrato(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    console.log(datos);
    this.ContratoForms.patchValue({
      cont_id: datos.cont_id,
      per_id: datos.per_id,
      tplea_id: datos.tplea_id,
      cont_contactos: datos.cont_contactos,
      cont_correos: datos.cont_correos,
      cont_direccion: datos.cont_direccion,
      cont_expertenecalificacion: datos.cont_expertenecalificacion,
      cont_formapago: datos.cont_formapago,
      cont_gestorquegenera: datos.cont_gestorquegenera,
      cont_monto: datos.cont_monto,
      cont_razonsocial: datos.cont_razonsocial,
      cont_actividadcomercial: datos.cont_actividadcomercial,
      cont_referencia: datos.cont_referencia,
      cont_ruc: datos.cont_ruc,
      cont_tipoplan: datos.cont_tipoplan,
      cont_idgestion: datos.cont_idgestion,
      cont_fecha_act: this.Fechas.fechaFormato(datos.cont_fecha_act),
      cont_fecha_desact: this.Fechas.fechaFormato(datos.cont_fecha_desact),
      cont_fecha_in: this.Fechas.fechaFormato(datos.cont_fecha_in),
      cont_fecha_mod: this.Fechas.fechaFormato(datos.cont_fecha_mod),
      cont_esactivo: datos.cont_esactivo === '1' ? true : false
    });

    this.ContratoFormsObj.patchValue({
      cont_id: datos.cont_id,
      cont_contactos: datos.cont_contactos,
      cont_correos: datos.cont_correos
    });

    const contactosSeleccionados = datos.cont_contactos
      ? datos.cont_contactos.split(',').map((x: string) => x.trim())
      : [];
    const correosSeleccionados = datos.cont_correos
      ? datos.cont_correos.split(',').map((x: string) => x.trim())
      : [];

    setTimeout(() => {
      this.ListaTelefonos.forEach((tel, i) => {
        const seleccionado = contactosSeleccionados.includes(tel.telf_numero);
        this.telefonosFormArray.at(i).get('seleccionado')?.setValue(seleccionado);
      });

      this.ListaCorreos.forEach((cor, i) => {
        const seleccionado = correosSeleccionados.includes(cor.cor_mail);
        this.correosFormArray.at(i).get('seleccionado')?.setValue(seleccionado);
      });

      this.obtenerSeleccionadosC(); 
    }, 500); 

    this.ListarTipoLead();
    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.ResetContratoForms();
    this.ResetContratoFormsObj();
    this.ListaTiposLead = [];

    /************ variables de Contenido ********** */
    this.loading = false;
    // this.visible = false;
    // this.FraccionDatos = 0;
    // this.DatosBienInmueble = [];
    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');
    // this.buscarPersona.patchValue('');
    this.TituloFormulario = '';
    this.ActDesControles(0);
  }

  // ****************************************** INFORMACION DEL CLIENTE (PERSONA)  *****************************************************************
  PersonaInf!: PersonaI | null;
  TipoVistaInfPersona: number = 0;
  Persona: string = '';
  AsignacionInf!: Persona_Gestor_ServicioI | null;

  BuscarInfPersona(dato: any, tipo: number) {
    const CargandoLoad = document.getElementById(
      'Cargando'
    ) as HTMLInputElement;
    CargandoLoad.classList.add('modal--show');
    this.TipoVistaInfPersona = tipo;
    this.TituloFormulario = 'Contrato';
    this.ActDesControles(1);
    let filtro: GestionarPropioContrato = {
      tipo: 0,
      identificacion: (dato.identificacion == '' ? '0' : dato.identificacion)!
    };
    
    this.api
    .GetGestionPersona(filtro)   
    .pipe(
      map((tracks) => {
        const datos = tracks['data'];
        if (!datos) {
          this.alerta.NoExistenDatos();
        } else {
          this.PersonaInf = datos.persona;
          this.Persona = this.PersonaInf!.per_nombrecompleto;
          this.AsignacionInf = datos.asignacion;
          this.ContratoForms.patchValue({
            per_id: datos.persona.per_id,
            cont_gestorquegenera: datos.asignacion.ges_idasignado
          });
          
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

  BuscarComplementos(dato: any) {
    (dato.tipo = 1),
    this.api
      .GetGestionPersona(dato)
      .pipe(
      map((tracks) => {
        const datos = tracks['data'];
        if (!datos) {
          this.alerta.NoExistenDatos();
        } else {
          this.ListaCorreos = datos.correos;
          this.ListaTelefonos = datos.telefonos;
          //this.ListaPersonaGestorServicio = datos.asignaciones
        }
      }),
      catchError((error) => {
        this.alerta.ErrorAlRecuperarElementos();
        throw new Error(error);
      })
      )
    .subscribe();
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
      this.ListarElementos(2);
    }
    this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
    this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
    this.FraccionarValores();
  }

  BtnPreviousUser(rango?: number) {
    if (rango != null) {
      this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
      this.ListarElementos(2);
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
    
    ThIdentificacion.style.color = '';
    ThNombre.style.color = '';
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
        const resultado = this. ListaContrato.filter((elemento) => {
          return elemento.per_identificacion.includes(nombre.toUpperCase());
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
        const resultado = this. ListaContrato.filter((elemento) => {
          return elemento.per_nombrecompleto.includes(nombre.toUpperCase());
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

  CargarDatosPersona(per_id: number) {
    this.loading = true;
    forkJoin({
      telefonos: this.api.GetTelefonoFracionadoFiltro( per_id.toString(), 6),
      correos: this.api.GetCorreoFracionadoFiltro( per_id.toString(), 7),
    })
    .pipe(
      catchError(error => {
        this.alerta.ErrorAlRecuperarElementos();
        return of({ telefonos: [], correos: [], gestiones: [] });
      })
    )
    .subscribe(({ telefonos, correos }) => {
      this.ListaTelefonos = telefonos['data'];
      this.ListaCorreos = correos['data'];
      this.telefonosFormArray.clear();
      this.ListaTelefonos.forEach(() => 
      this.telefonosFormArray.push(
        new FormGroup({ seleccionado: new FormControl(false) })
      )
    );
    this.correosFormArray.clear();
    this.ListaCorreos.forEach(() => 
      this.correosFormArray.push(
        new FormGroup({ seleccionado: new FormControl(false) })
      )
    );
  
    this.loading = false;
    });
  }

  get telefonos(): FormArray {
    return this.ContratoForms.get('telefonos') as FormArray;
  }

  get correos(): FormArray {
    return this.ContratoForms.get('correos') as FormArray;
  }

  resetSeleccionados() {
    if(this.pestanaActiva === 'telefonos')
    {
      this.correosFormArray.controls.forEach(control => {
        control.get('seleccionado')?.setValue(false);
      });
    }

    this.telefonosFormArray.controls.forEach(control => {
      control.get('seleccionado')?.setValue(false);
    });
  }
  
}
