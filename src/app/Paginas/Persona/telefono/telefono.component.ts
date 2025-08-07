import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import { ApiService } from 'src/app/service/api.service';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { catchError, map } from 'rxjs';
import {
  PersonaI,
  TelefonoI,
  Tipo_TelefonoI,
} from 'src/app/Modelos/response.interface';
import { TipoDeTexto } from 'src/app/Control/TipoDeTexto';
import { SignalrService } from 'src/app/service/signalr.service';


@Component({
  selector: 'app-telefono',
  templateUrl: './telefono.component.html',
  styleUrl: './telefono.component.css'
})
export class TelefonoComponent implements OnInit {
  public telefonos: TelefonoI[] = [];
  public telefonosNuevos: TelefonoI[] = [];
  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    public validar: TipoDeTexto,
    private signalrService: SignalrService
  ) {}

  ngOnInit(): void {
    console.log('🟢 ngOnInit ejecutado');

    this.ListarElementos(1);
    this.ListarPersonas();
    this.ListarTipoTelefono();
    this.signalrService.startConnection();
    this.signalrService.telefonoRecibido$.subscribe((telefono: TelefonoI) => {
    console.log('📥 Teléfono recibido por SignalR:', telefono);
    this.ListaTelefonos.unshift(telefono); // Corregido aquí
    this.FraccionarValores(0, this.ListaTelefonos, this.ConstanteFraccion); // Asegura que se pagine
  });

  // Nuevo: actualización visual en tiempo real
  this.signalrService.telefonoActualizado$.subscribe((telefono: TelefonoI) => {
    const index = this.ListaTelefonos.findIndex(t => t.telf_id === telefono.telf_id);
    if (index !== -1) {
      this.ListaTelefonos[index] = telefono;
      this.FraccionarValores(0, this.ListaTelefonos, this.ConstanteFraccion);
    }
  });

  // Nuevo: eliminación visual en tiempo real
  this.signalrService.telefonoEliminado$.subscribe((id: number) => {
    this.ListaTelefonos = this.ListaTelefonos.filter(t => t.telf_id !== id);
    this.FraccionarValores(0, this.ListaTelefonos, this.ConstanteFraccion);
  });

  }

  ListaPersonas: PersonaI[] = [];
  ListaTipoTelefono: Tipo_TelefonoI[] = [];
  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'telefono';
  }) as ResultadoMenuI;
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Identificación',
    'Nombre Completo',
    'Nombre Incompleto',
    'Telefono',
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
    this.txtBusqueda.patchValue(this.txtBusqueda.value!.toUpperCase());
  }

  // ****************************************** LISTAR ELEMENTOS *****************************************************************
  ListaTelefonos: any[] = [];

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaTelefonos = [];
      this.FraccionDatos = 0;
    }
    let listadoObjeto:any[] = [];
    this.ListaTelefonos = [];
    this.loading = true;
    this.api
      .GetTelefonoFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaTelefonos = tracks['data'];
          console.log( tracks['data'])
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaTelefonos.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaTelefonos.length;
            this.FraccionarValores(
              0,
              this.ListaTelefonos,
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

  FiltrarElemento() {
    const valor: any = this.txtBusqueda.value?.toString();
    let tipo: number;
    if (this.itemBusqueda.value === 'Estado') {
      tipo = 0;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Identificación') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Completo') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Telefono') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaTelefonos = [];
    this.loading = true;
    this.api
      .GetTelefonoFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaTelefonos = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaTelefonos.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaTelefonos.length;
            this.FraccionarValores(
              0,
              this.ListaTelefonos,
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

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  Persona = new FormControl({ value: '', disabled: true }, Validators.required);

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

  TelefonosForms = new FormGroup({
    telf_id: new FormControl(0, Validators.required),
    per_id: new FormControl('', Validators.required),
    tiptelf_id: new FormControl('', Validators.required),
    // idoperadoratelefonica: new FormControl(''),
    // telf_detalleplanoperadoratelefonica: new FormControl(''),
    telf_numero: new FormControl('', [Validators.required,this.validar.validarLongitudMinMax(7,13),this.validar.VFN_SoloNumeros()]),
    telf_predeterminado: new FormControl(true),
    telf_estado: new FormControl(''),
    telf_descripcion: new FormControl(''),
    telf_fecha_act: new FormControl(this.Fechas.fecha()),
    telf_fecha_desact: new FormControl(this.Fechas.fecha()),
    telf_fecha_in: new FormControl(this.Fechas.fecha()),
    telf_fecha_mod: new FormControl(this.Fechas.fecha()),
    telf_esactivo: new FormControl(true),
    telf_origendatos: new FormControl('Gestion_Equifax'),
  });

  ResetTelefonosForms() {
    this.TelefonosForms.reset({
      telf_id: 0,
      per_id: '',
      tiptelf_id: '',
      // idoperadoratelefonica: '',
      // telf_detalleplanoperadoratelefonica: '',
      telf_numero: '',
      telf_predeterminado: true,
      telf_estado: '',
      telf_descripcion: '',
      telf_fecha_act: this.Fechas.fecha(),
      telf_fecha_desact: this.Fechas.fecha(),
      telf_fecha_in: this.Fechas.fecha(),
      telf_fecha_mod: this.Fechas.fecha(),
      telf_esactivo: true,
      telf_origendatos: 'Gestion_Equifax',
    });
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.TelefonosForms.get('telf_id')?.disable();
      this.TelefonosForms.get('per_id')?.disable();
      this.TelefonosForms.get('tiptelf_id')?.disable();
      // this.TelefonosForms.get('idoperadoratelefonica')?.disable();
      // this.TelefonosForms.get('telf_detalleplanoperadoratelefonica')?.disable();
      this.TelefonosForms.get('telf_numero')?.disable();
      this.TelefonosForms.get('telf_predeterminado')?.disable();
      this.TelefonosForms.get('telf_estado')?.disable();
      this.TelefonosForms.get('telf_descripcion')?.disable();
      this.TelefonosForms.get('telf_fecha_act')?.disable();
      this.TelefonosForms.get('telf_fecha_desact')?.disable();
      this.TelefonosForms.get('telf_fecha_in')?.disable();
      this.TelefonosForms.get('telf_fecha_mod')?.disable();
      this.TelefonosForms.get('telf_esactivo')?.disable();
      this.TelefonosForms.get('telf_origendatos')?.disable();
    }
    if (num === 1) {
      //activos
      this.TelefonosForms.get('telf_id')?.enable();
      this.TelefonosForms.get('per_id')?.enable();
      this.TelefonosForms.get('tiptelf_id')?.enable();
      // this.TelefonosForms.get('idoperadoratelefonica')?.enable();
      // this.TelefonosForms.get('telf_detalleplanoperadoratelefonica')?.enable();
      this.TelefonosForms.get('telf_numero')?.enable();
      this.TelefonosForms.get('telf_predeterminado')?.enable();
      this.TelefonosForms.get('telf_estado')?.enable();
      this.TelefonosForms.get('telf_descripcion')?.enable();
      this.TelefonosForms.get('telf_fecha_act')?.enable();
      this.TelefonosForms.get('telf_fecha_desact')?.enable();
      this.TelefonosForms.get('telf_fecha_in')?.enable();
      this.TelefonosForms.get('telf_fecha_mod')?.enable();
      this.TelefonosForms.get('telf_esactivo')?.enable();
      this.TelefonosForms.get('telf_origendatos')?.enable();
    }
    if (num === 2) {
      //edicion
      this.TelefonosForms.get('per_id')?.enable();
      this.TelefonosForms.get('tiptelf_id')?.enable();
      // this.TelefonosForms.get('idoperadoratelefonica')?.enable();
      // this.TelefonosForms.get('telf_detalleplanoperadoratelefonica')?.enable();
      this.TelefonosForms.get('telf_numero')?.enable();
      this.TelefonosForms.get('telf_predeterminado')?.enable();
      this.TelefonosForms.get('telf_estado')?.enable();
      this.TelefonosForms.get('telf_descripcion')?.enable();
      this.TelefonosForms.get('telf_esactivo')?.enable();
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
    this.EncerarComponentes();
  }

  GuardarObjeto(datos: any) {
    if (this.TituloFormulario === 'Agregar' && Number(datos.telf_id) === 0) {
        delete datos.telf_id;
    }
    datos.per_id = Number(datos.per_id);
    datos.tiptelf_id = Number(datos.tiptelf_id);
    datos.telf_esactivo = datos.telf_esactivo.toString() === 'true' ? '1' : '0';
    datos.telf_predeterminado = datos.telf_predeterminado.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              // this.TextoFiltro.patchValue('');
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
        .PostTelefono(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              // this.TextoFiltro.patchValue('');
              this.alerta.RegistroAgregado();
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
    }
  }

  /************************************** EDITAR ELEMENTO  ******************************************************** */
  ActualizaEstado(elemento: TelefonoI) {
    elemento.telf_esactivo = (elemento.telf_esactivo == '1' ? 0 : 1).toString();
    this.api.PutTelefono(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: TelefonoI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.telf_esactivo = '3';
        //this.api.PutTelefono(elemento).subscribe((x) => {
        this.api.PutEliminarTelefono(elemento.telf_id!).subscribe((res) => {
          // this.ListarElementos(1);
          this.signalrService.telefonoEliminado$.next(elemento.telf_id!);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.TelefonosForms.patchValue({
      telf_id: datos.telf_id,
      per_id: datos.per_id,
      tiptelf_id: datos.tiptelf_id ?? '',
      
      // idoperadoratelefonica: datos.idoperadoratelefonica,
      // telf_detalleplanoperadoratelefonica: datos.telf_detalleplanoperadoratelefonica,
      
      telf_numero: datos.telf_numero,
      telf_descripcion: datos.telf_descripcion,
      telf_predeterminado: datos.telf_predeterminado  === '1' ? true : false,
      telf_estado: datos.telf_estado ?? '',
      telf_fecha_act: this.Fechas.fechaFormato(datos.telf_fecha_act),
      telf_fecha_desact: this.Fechas.fechaFormato(datos.telf_fecha_desact),
      telf_fecha_in: this.Fechas.fechaFormato(datos.telf_fecha_in),
      telf_fecha_mod: this.Fechas.fechaFormato(datos.telf_fecha_mod),
      telf_esactivo: datos.telf_esactivo === '1' ? true : false,
      telf_origendatos: datos.telf_origendatos
    });
    /*
    if (num != 1) {
      this.ListarTipoTelefonos();
      this.BuscarPersona(datos.per_id);
      
    }
    */
    this.AgregarEditarElemento(num);
  }

  // ****************************************** OTROS ELEMENTOS *****************************************************************
  PersonaSeleccionado!: PersonaI | null;

  BuscarPersona(identificacion: string) {
    this.Persona.patchValue('');
    if (identificacion == '') {
      this.alerta.ErrorEnLaPeticion(
        'No ingreso ningun identificador para su busqueda'
      );
    } else {
      this.api
        .GetPersonaFracionadoFiltro(identificacion, 10)
        .pipe(
          map((tracks) => {
            const datos = tracks['data'];
            if (!datos) {
              this.alerta.NoExistenDatos();
            } else {
              this.PersonaSeleccionado = datos;
              this.Persona.patchValue(datos.per_nombrecompleto);
            }
          }),
          catchError((error) => {
            this.alerta.ErrorAlRecuperarElementos();
            throw new Error(error);
          })
        )
        .subscribe();
    }
  }

  ListarPersonas()
  {
    this.ListaPersonas = [];
        this.api
        .GetPersonaFracionado(this.FraccionDatos, this.RangoDatos)
        .pipe(
        map((tracks) => {
          this. ListaPersonas = tracks['data'];
         // this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaPersonas.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            // this.loading = false;
            // this.ContadorDatosGeneral = this. ListaCorreo.length;
            // this.FraccionarValores(
            //   this. ListaCorreo,
            //   this.ConstanteFraccion
            // );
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

  ListarTipoTelefono()
  {
    this.ListaTipoTelefono = [];
    this.api
    .GetTipo_TelefonoFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this. ListaTipoTelefono = tracks['data'];
          //this.DatosTemporalesBusqueda = tracks['data'];
          if (this. ListaTipoTelefono.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            // this.loading = false;
            // this.ContadorDatosGeneral = this. ListaCorreo.length;
            // this.FraccionarValores(
            //   this. ListaCorreo,
            //   this.ConstanteFraccion
            // );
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

  ////////////////////////////////////////  CLIENTE   ////////////////////////////////////////////////
  TipoIdentificacion: any[] = [
    { id: 1, name: 'Cedula', value: '1' },
    { id: 2, name: 'Ruc', value: '2' },
    { id: 3, name: 'Pasaporte', value: '3' },
  ];
  Genero: any[] = [
    { id: 1, name: 'Hombre', value: 'M' },
    { id: 2, name: 'Mujer', value: 'F' },
    { id: 3, name: 'No responder', value: '0' },
  ];
  EstadoCivil: any[] = [
    { id: 1, name: 'Soltero/a', value: '1' },
    { id: 2, name: 'Casado/a', value: '2' },
    { id: 3, name: 'Divorciado/a', value: '3' },
    { id: 4, name: 'Viudo/a', value: '4' },
    { id: 5, name: 'Union-Libre', value: '5' },
    { id: 6, name: 'No especificado', value: '6' },
  ];

  ModoVistaPersona: boolean = false;
  PersonaForms = new FormGroup({
    per_id: new FormControl( 0, Validators.required),
    per_identificacion: new FormControl('', Validators.required),
    per_nombrecompleto: new FormControl('', Validators.required),
    per_fechanacimiento: new FormControl(this.Fechas.fecha()),
    per_genero: new FormControl(''),
    per_idtipodeidentificacion: new FormControl(''),
    per_idestadocivil: new FormControl(''),
    per_esempresa: new FormControl(true),
    per_descripcion: new FormControl(''),
    per_fecha_act: new FormControl(this.Fechas.fecha()),
    per_fecha_desact: new FormControl(this.Fechas.fecha()),
    per_fecha_in: new FormControl(this.Fechas.fecha()),
    per_fecha_mod: new FormControl(this.Fechas.fecha()),
    per_esactivo: new FormControl(true),
    per_fallecido: new FormControl(true),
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
      per_fecha_act: this.Fechas.fecha(),
      per_fecha_desact: this.Fechas.fecha(),
      per_fecha_in: this.Fechas.fecha(),
      per_fecha_mod: this.Fechas.fecha(),
      per_esactivo: true,
      per_fallecido: true,
    });
  }
  
  VerPersona() {
      this.PersonaForms.get('per_id')?.disable()
      this.PersonaForms.get('per_idtipodeidentificacion')?.disable()
      this.PersonaForms.get('per_identificacion')?.disable()
      this.PersonaForms.get('per_nombrecompleto')?.disable()
      this.PersonaForms.get('per_fechanacimiento')?.disable()
      this.PersonaForms.get('per_genero')?.disable()
      this.PersonaForms.get('per_idestadocivil')?.disable()
      this.PersonaForms.get('per_esempresa')?.disable()
      this.PersonaForms.get('per_descripcion')?.disable()
      this.PersonaForms.get('per_esactivo')?.disable()
      this.PersonaForms.get('per_fallecido')?.disable()
    this.ModoVistaPersona = true;
    (<HTMLElement>document.getElementById('ModalPersona')).classList.add(
      'modal--show'
    );
    this.PersonaForms.patchValue({
      per_id: this.PersonaSeleccionado!.per_id,
      per_idtipodeidentificacion: this.PersonaSeleccionado!.per_idtipodeidentificacion.toString(),
      per_identificacion: this.PersonaSeleccionado!.per_identificacion,
      per_nombrecompleto: this.PersonaSeleccionado!.per_nombrecompleto,
      per_fechanacimiento: this.Fechas.fechaCortaFormato(
        this.PersonaSeleccionado!.per_fechanacimiento
      ),
      per_genero: this.PersonaSeleccionado!.per_genero,
      per_idestadocivil: this.PersonaSeleccionado!.per_idestadocivil,
      per_fallecido: this.PersonaSeleccionado!.per_fallecido === '1' ? true : false,
      per_esempresa: this.PersonaSeleccionado!.per_esempresa === '1' ? true : false,
      per_descripcion: this.PersonaSeleccionado!.per_descripcion,
      per_esactivo: this.PersonaSeleccionado!.per_esactivo === '1' ? true : false
    });
  }

  AbrirModalPersona() {
    this.TelefonosForms.patchValue({ per_id: '' });
    this.Persona.patchValue('');
    (<HTMLElement>document.getElementById('ModalPersona')).classList.add(
      'modal--show'
    );
  }

  CerrarModalPersona() {
    this.PersonaForms.get('per_idtipodeidentificacion')?.enable();
    this.PersonaForms.get('per_identificacion')?.enable();
    this.PersonaForms.get('per_nombrecompleto')?.enable();
    this.PersonaForms.get('per_fechanacimiento')?.enable();
    this.PersonaForms.get('per_genero')?.enable();
    this.PersonaForms.get('per_idestadocivil')?.enable();
    this.PersonaForms.get('per_fallecido')?.enable();
    this.PersonaForms.get('per_esempresa')?.enable();
    this.PersonaForms.get('per_descripcion')?.enable();
    this.PersonaForms.get('per_esactivo')?.enable();
    this.ModoVistaPersona = false;
    (<HTMLElement>document.getElementById('ModalPersona')).classList.remove(
      'modal--show'
    );
    this.ResetPersonaForms();
  }

  GuardarObjetoPersona(datos: any) {
    const minDate = new Date('1969-12-31').toISOString().split('T')[0];
    datos.per_fechanacimiento = datos.per_fechanacimiento == '' ? minDate : datos.per_fechanacimiento;
    datos.per_genero = datos.per_genero[0];
    datos.per_idestadocivil = datos.per_idestadocivil[0];
    datos.per_idtipodeidentificacion = Number(datos.per_idtipodeidentificacion);

    datos.per_esactivo =
    datos.per_esactivo.toString() === 'true' ? '1' : '0';

    datos.per_esempresa =
    datos.per_esempresa.toString() === 'true' ? '1' : '0';


    datos.per_fallecido =
    datos.per_fallecido.toString() === 'true' ? '1' : '0';

    this.api
      .PostPersona(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarModalPersona();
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
  }

  //////////////////////////////////////////  TIPO TELEFONO   /////////////////////////////////////////////////////
  TipoTelefonoList: Tipo_TelefonoI[] = [];

  ListarTipoTelefonos() {
    this.api
      .GetTelefonoFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.TipoTelefonoList = tracks['data'];
        })
      )
      .subscribe();
  }

  TipoTelefonoForms = new FormGroup({
    tiptelf_id: new FormControl(0, Validators.required),
    tiptelf_descripcion: new FormControl('', Validators.required),
    tiptelf_observacion: new FormControl(''),
    tiptelf_fecha_act: new FormControl(this.Fechas.fecha()),
    tiptelf_fecha_desact: new FormControl(this.Fechas.fecha()),
    tiptelf_fecha_in: new FormControl(this.Fechas.fecha()),
    tiptelf_fecha_mod: new FormControl(this.Fechas.fecha()),
    tiptelf_esactivo: new FormControl(true),
  });

  ResetTipoTelefonoForms() {
    this.TipoTelefonoForms.reset({
      tiptelf_id: 0,
      tiptelf_descripcion: '',
      tiptelf_fecha_act: this.Fechas.fecha(),
      tiptelf_fecha_desact: this.Fechas.fecha(),
      tiptelf_fecha_in: this.Fechas.fecha(),
      tiptelf_fecha_mod: this.Fechas.fecha(),
      tiptelf_esactivo: true,
    });
  }

  AbrirModalTipoTelefono() {
    this.TelefonosForms.patchValue({ tiptelf_id: '' });
    this.TipoTelefonoList = [];
    (<HTMLElement>document.getElementById('ModalTipoTelefono')).classList.add(
      'modal--show'
    );
  }

  CerrarModalTipoTelefono() {
    (<HTMLElement>(
      document.getElementById('ModalTipoTelefono')
    )).classList.remove('modal--show');
    this.ResetTipoTelefonoForms();
  }

  GuardarObjetoTipoTelefono(datos: any) {
    datos.tel_tip_esactivo =
    datos.tel_tip_esactivo.toString() === 'true' ? '1' : '0';

    this.api
      .PostTipo_Telefono(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarModalTipoTelefono();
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
  }


  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    // this.UsuarioVista = null;
    this.TipoTelefonoList = [];
    this.Persona.patchValue('');
    this.PersonaSeleccionado = null;
    this.ResetTelefonosForms();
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

  // ****************************************** PAGINACION *****************************************************************
  DatosCargaMasiva!: any[];
  DatosTemporales: any[] = [];
  ContadorDatos: number = 0;
  RangoPaginacion: number = 0;
  InicioPaginacion: number = 0;
  FinalPaginacion: number = 0;
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  FraccionarValores(tipo: number, datos?: any, rango?: number) {
    if (rango != null && datos != null) {
      if (tipo == 0) {
        this.EncerarVariablesPaginacion(0);
        this.ContadorDatos = datos.length;
        this.DatosTemporales = datos;
        this.RangoPaginacion = rango;
        this.FinalPaginacion = rango;
        this.DatosCargaMasiva = datos.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    } else {
      if (tipo == 0) {
        this.DatosCargaMasiva = this.DatosTemporales.slice(
          this.InicioPaginacion,
          this.FinalPaginacion
        );
      }
    }
  }

  BtnNext(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos + this.RangoDatos;
        this.ListarElementos(2);
      }
      this.InicioPaginacion = this.InicioPaginacion + this.RangoPaginacion;
      this.FinalPaginacion = this.FinalPaginacion + this.RangoPaginacion;
      this.FraccionarValores(0);
    }
  }

  BtnPrevious(tipo: number, rango?: number) {
    if (tipo == 0) {
      if (rango != null) {
        this.FraccionDatos = this.FraccionDatos - this.RangoDatos;
        this.ListarElementos(2);
      }

      if (this.InicioPaginacion >= this.RangoPaginacion) {
        this.InicioPaginacion = this.InicioPaginacion - this.RangoPaginacion;
        this.FinalPaginacion = this.FinalPaginacion - this.RangoPaginacion;
        this.FraccionarValores(0);
      }
    }
  }

  EncerarVariablesPaginacion(tipo: number) {
    if (tipo == 0) {
      this.ContadorDatos = 0;
      this.RangoPaginacion = 0;
      this.InicioPaginacion = 0;
      this.FinalPaginacion = 0;
      this.DatosTemporales = [];
    }
  }

  /*********************  FILTRO MODO GENERAL *********************** */
  DatosTemporalesBusqueda: any[] = [];
  FirltroPor: string = '';

  FiltrarPor(filtro: string, etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const ThNombres = document.getElementById(
      'ThNombres' + etiqueta
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThTelefono = document.getElementById(
      'ThTelefono' + etiqueta
    ) as HTMLInputElement;

    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = filtro;
    ThNombres.style.color = '';
    ThIdentificacion.style.color = '';
    ThTelefono.style.color = '';
    TxtFiltro.value = '';
    TxtFiltro.disabled = false;
    TxtFiltro.focus();
  }

  FiltrarLista(num: number, etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    const contador = TxtFiltro.value!.length;
    this.EncerarVariablesPaginacion(0);
    lblFiltro.textContent != 'Telefono'
      ? (TxtFiltro.value = TxtFiltro.value!.toUpperCase())
      : (TxtFiltro.value = TxtFiltro.value!);
    const ThNombres = document.getElementById(
      'ThNombres' + etiqueta
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThTelefono = document.getElementById(
      'ThTelefono' + etiqueta
    ) as HTMLInputElement;

    if (lblFiltro.textContent === 'Nombres') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaTelefonos.filter((elemento) => {
          return elemento.per_nombrecompleto.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThNombres.style.color = 'red';
      } else {
        ThNombres.style.color = '';
      }
    }
    if (lblFiltro.textContent === 'Identificacion') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaTelefonos.filter((elemento) => {
          return elemento.per_identificacion.includes(nombre.toUpperCase());
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThIdentificacion.style.color = 'red';
      } else {
        ThIdentificacion.style.color = '';
      }
    }
    if (lblFiltro.textContent === 'Telefono') {
      let nombre = TxtFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaTelefonos.filter((elemento) => {
          return elemento.telf_numero.includes(nombre);
        });
        this.FraccionarValores(0, resultado, this.ConstanteFraccion);
      }

      if (contador != 0) {
        ThTelefono.style.color = 'red';
      } else {
        ThTelefono.style.color = '';
      }
    }
  }

  VaciarFiltro(etiqueta: number) {
    const TxtFiltro = document.getElementById(
      'TxtFiltro' + etiqueta
    ) as HTMLInputElement;
    const ThIdentificacion = document.getElementById(
      'ThIdentificacion' + etiqueta
    ) as HTMLInputElement;
    const ThNombres = document.getElementById(
      'ThNombres' + etiqueta
    ) as HTMLInputElement;
    const ThTelefono = document.getElementById(
      'ThTelefono' + etiqueta
    ) as HTMLInputElement;
    const lblFiltro = document.getElementById(
      'lblFiltro' + etiqueta
    ) as HTMLInputElement;
    lblFiltro.textContent = '';
    ThNombres.style.color = '';
    ThIdentificacion.style.color = '';
    ThTelefono.style.color = '';
    TxtFiltro.disabled = true;
    TxtFiltro.value = '';
    this.FirltroPor = '';
    if (etiqueta === 0) {
      this.FraccionarValores(
        0,
        this.DatosTemporalesBusqueda,
        this.ConstanteFraccion
      );
    }
  }
}
