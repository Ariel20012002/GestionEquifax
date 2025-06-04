import { Component, Injectable, OnInit  } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CookieService } from 'ngx-cookie-service';
import { catchError, map } from 'rxjs';
import { Alertas } from 'src/app/Control/Alerts';
import { Fechas } from 'src/app/Control/Fechas';
import {
  ResultadoGestorI,
  ResultadoMenuI,
  ResultadoPermisosI,
} from 'src/app/Modelos/login.interface';
import { ProvinciaI, PaisI } from 'src/app/Modelos/response.interface';
import { ApiService } from 'src/app/service/api.service';

@Injectable({
  providedIn: 'root',
})
@Component({
  selector: 'app-provincias',
  templateUrl: './provincias.component.html',
  styleUrl: './provincias.component.css'
})
export class ProvinciasComponent implements OnInit {

  constructor(
    private api: ApiService,
    private alerta: Alertas,
    public Fechas: Fechas,
    private cookeService: CookieService
  ) {}

  ngOnInit(): void {
    this.ListarElementos(1);
  }

  permisos: ResultadoPermisosI = JSON.parse(localStorage.getItem('usuario')!);
  Usuario: ResultadoGestorI = this.permisos.gestor;
  Menu: ResultadoMenuI[] = this.permisos.menu;
  PaginaActual: ResultadoMenuI = this.Menu.find((elemento) => {
    return elemento.men_url === 'provincias';
  }) as ResultadoMenuI; 
  ConstanteFraccion: number = Number(this.Usuario.usr_fraccion_datos);
  RangoDatos: number = Number(this.Usuario.usr_rango_datos);
  LecturaEscritura: number = Number(this.PaginaActual.men_lectura);
  PaginaNombre: string = this.PaginaActual.men_descripcion;
  loading: boolean = false;

  // ****************************************** CONTROLES DE BUSQUEDA *****************************************************************
  ParametrosDeBusqueda: Array<string> = [
    '',
    'Nombre',
    'Nombre Incompleto',
    'Codigo',
    'Codigo Incompleto',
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
  ListaProvincia: any[] = [];
  FraccionDatos: number = 0;
  ContadorDatosGeneral: number = 0;

  ListarElementos(num: number) {
    this.GetBusquedaPor('');
    if (num === 1) {
      this.ListaProvincia = [];
      this.FraccionDatos = 0;
    }

    this.ListaProvincia = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetProvinciaFracionado(this.FraccionDatos, this.RangoDatos)
      .pipe(
        map((tracks) => {
          this.ListaProvincia = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaProvincia.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaProvincia.length;
            this.FraccionarValores(this.ListaProvincia, this.ConstanteFraccion);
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
    if (this.itemBusqueda.value === 'Nombre') {
      tipo = 1;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo') {
      tipo = 2;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Nombre Incompleto') {
      tipo = 3;
      this.GetFiltrarElemento(valor, tipo);
    }
    if (this.itemBusqueda.value === 'Codigo Incompleto') {
      tipo = 4;
      this.GetFiltrarElemento(valor, tipo);
    }
  }

  GetFiltrarElemento(valor: string, tipo: number) {
    this.ListaProvincia = [];
    this.loading = true;
    let listadoObjeto:any[] = [];
    this.api
      .GetProvinciaFracionadoFiltro(valor, tipo)
      .pipe(
        map((tracks) => {
          this.ListaProvincia = tracks['data'];
          this.DatosTemporalesBusqueda = tracks['data'];
          if (this.ListaProvincia.length === 0) {
            this.loading = false;
            this.alerta.NoExistenDatos();
          } else {
            this.loading = false;
            this.ContadorDatosGeneral = this.ListaProvincia.length;
            this.FraccionarValores(this.ListaProvincia, this.ConstanteFraccion);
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

  // ****************************************** OTROS ELEMENTOS *****************************************************************
  PaisList: PaisI[] = [];
  ModoPais: Number = 0;
  ListarPais() {
    this.api
      .GetPaisFracionado(0, 0)
      .pipe(
        map((tracks) => {
          this.PaisList = tracks['data'];
        })
      )
      .subscribe();
  }

  /************************************** OPERACIONES DE OTROS FORMULARIOS  ******************************************************** */
  PaisForms = new FormGroup({
    pais_id: new FormControl(0, Validators.required),
    pais_nombre: new FormControl('', Validators.required),
    pais_codigo: new FormControl('', Validators.required),
    pais_fecha_act: new FormControl(this.Fechas.fecha()),
    pais_fecha_desact: new FormControl(this.Fechas.fecha()),
    pais_fecha_in: new FormControl(this.Fechas.fecha()),
    pais_fecha_mod: new FormControl(this.Fechas.fecha()),
    pais_esactivo: new FormControl(true),
  });
  
  ResetPaisForms() {
    this.PaisForms.reset({
      pais_id: 0,
      pais_nombre: '',
      pais_codigo: '',
      pais_fecha_act: this.Fechas.fecha(),
      pais_fecha_desact: this.Fechas.fecha(),
      pais_fecha_in: this.Fechas.fecha(),
      pais_fecha_mod: this.Fechas.fecha(),
      pais_esactivo: true,
    });
  }

  VerPais(id: string) {
    this.ModoPais = 1;
    const resultado: PaisI | undefined = this.PaisList.find((elemento) => {
      return elemento.pais_id === Number(id);
    });
    
  if (resultado) {
    this.PaisForms.patchValue({
      pais_nombre: resultado.pais_nombre,
      pais_codigo: resultado.pais_codigo,
      pais_esactivo: resultado.pais_esactivo === '1' ? true : false,
    
    });
  }
    (<HTMLElement>document.getElementById('AgregarPais')).classList.add(
      'modal--show'
    );
  }

  AgregarPais() {
    this.PaisList = [];
    this.ProvinciaForms.patchValue({
      pais_id: ''});
    (<HTMLElement>document.getElementById('AgregarPais')).classList.add(
      'modal--show'
    );
  }

  CerrarAgregarPais() {
    this.ModoPais = 0;
    this.ResetPaisForms();
    (<HTMLElement>(
      document.getElementById('AgregarPais')
    )).classList.remove('modal--show');
  }

  GuardarObjetoPais(datos: any) {
    datos.pais_id = Number(datos.pais_id);
    datos.pais_esactivo = datos.pais_esactivo.toString() === 'true' ? '1' : '0';
    this.api
      .PostPais(datos)
      .pipe(
        map((tracks) => {
          const exito = tracks['exito'];
          if (exito == 1) {
            this.CerrarAgregarPais();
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

  /************************************** AGREGAR ELEMENTO  ******************************************************** */
  TituloFormulario = '';
  ProvinciaForms = new FormGroup({
    pro_id: new FormControl(0, Validators.required),
    //pais_id: new FormControl(0, Validators.required),
    pais_id: new FormControl('', Validators.required),
    pro_nombre: new FormControl('', Validators.required),
    pro_codigo: new FormControl('', Validators.required),
    pro_fecha_act: new FormControl(this.Fechas.fecha()),
    pro_fecha_desact: new FormControl(this.Fechas.fecha()),
    pro_fecha_in: new FormControl(this.Fechas.fecha()),
    pro_fecha_mod: new FormControl(this.Fechas.fecha()),
    pro_esactivo: new FormControl(true),
  });

  ResetProvinciaForms() {
    this.ProvinciaForms.reset({
      pro_id: 0,
      pais_id: '',
      pro_nombre: '',
      pro_codigo: '',
      pro_fecha_act: this.Fechas.fecha(),
      pro_fecha_desact: this.Fechas.fecha(),
      pro_fecha_in: this.Fechas.fecha(),
      pro_fecha_mod: this.Fechas.fecha(),
      pro_esactivo: true,
    });
  }

  ActDesControles(num: number) {
    if (num === 0) {
      //inactivos
      this.ProvinciaForms.get('pro_id')?.disable();
      this.ProvinciaForms.get('pais_id')?.disable();
      this.ProvinciaForms.get('pro_nombre')?.disable();
      this.ProvinciaForms.get('pro_codigo')?.disable();
      this.ProvinciaForms.get('pro_fecha_act')?.disable();
      this.ProvinciaForms.get('pro_fecha_desact')?.disable();
      this.ProvinciaForms.get('pro_fecha_in')?.disable();
      this.ProvinciaForms.get('pro_fecha_mod')?.disable();
      this.ProvinciaForms.get('pro_esactivo')?.disable();
    }
    if (num === 1) {
      //activos
      this.ProvinciaForms.get('pro_id')?.enable();
      this.ProvinciaForms.get('pais_id')?.enable();
      this.ProvinciaForms.get('pro_nombre')?.enable();
      this.ProvinciaForms.get('pro_codigo')?.enable();
      this.ProvinciaForms.get('pro_fecha_act')?.enable();
      this.ProvinciaForms.get('pro_fecha_desact')?.enable();
      this.ProvinciaForms.get('pro_fecha_in')?.enable();
      this.ProvinciaForms.get('pro_fecha_mod')?.enable();
      this.ProvinciaForms.get('pro_esactivo')?.enable();
    }
    if (num === 2) {
      //edicion
      this.ProvinciaForms.get('pais_id')?.enable();
      this.ProvinciaForms.get('pro_nombre')?.enable();
      this.ProvinciaForms.get('pro_codigo')?.enable();
      this.ProvinciaForms.get('pro_esactivo')?.enable();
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
    datos.pais_id = Number(datos.pais_id);
    datos.pro_esactivo = datos.pro_esactivo.toString() === 'true' ? '1' : '0';
    if (this.TituloFormulario === 'Editar') {
      this.api
        .PutProvincia(datos)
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
        .PostProvincia(datos)
        .pipe(
          map((tracks) => {
            const exito = tracks['exito'];
            if (exito == 1) {
              this.ListarElementos(1);
              this.CerrarAgregarEditarElemento();
              this.EncerarComponentes();
              this.TextoFiltro.patchValue('');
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
  ActualizaEstado(elemento: ProvinciaI) {
    elemento.pro_esactivo = (elemento.pro_esactivo == '1' ? 0 : 1).toString();
    this.api.PutProvincia(elemento).subscribe((x) => this.ListarElementos(1));
  }

  EliminarElemento(elemento: ProvinciaI) {
    this.alerta.EliminarRegistro().then((confirmado) => {
      if (confirmado) {
        elemento.pro_esactivo = '3';
        this.api.PutProvincia(elemento).subscribe((x) => {
          this.ListarElementos(1);
          this.alerta.RegistroEliminado();
        });
      }
    });
  }

  CargarElemento(datos: any, num: number) {
    this.ListarPais();
    this.ProvinciaForms.patchValue({
      pro_id: datos.pro_id,
      pais_id: datos.pais_id,
      pro_nombre: datos.pro_nombre,
      pro_codigo: datos.pro_codigo,
      pro_fecha_act: this.Fechas.fechaFormato(datos.pro_fecha_act),
      pro_fecha_desact: this.Fechas.fechaFormato(datos.pro_fecha_desact),
      pro_fecha_in: this.Fechas.fechaFormato(datos.pro_fecha_in),
      pro_fecha_mod: this.Fechas.fechaFormato(datos.pro_fecha_mod),
      pro_esactivo: datos.pro_esactivo === '1' ? true : false,
    });

    this.AgregarEditarElemento(num);
  }

  // ****************************************** ENCERAR COMPONENTES *****************************************************************
  EncerarComponentes() {
    this.PaisList = [];
    this.ResetProvinciaForms();
    /************ variables de Contenido ********** */
    this.loading = false;

    this.itemBusqueda.patchValue('');
    this.txtBusqueda.patchValue('');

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
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;

    ThNombre.style.color = '';
    inputElement.disabled = false;
    inputElement.focus();
  }
  
  FiltrarLista(num: number) {
    const contador = this.TextoFiltro.value!.trim().length!;
    this.EncerarVariablesPaginacion();
    this.TextoFiltro.patchValue(this.TextoFiltro.value!.toUpperCase());
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    if (this.FirltroPor === 'Nombre') {
      let nombre = this.TextoFiltro.value!;
      if (num === 0) {
        const resultado = this.ListaProvincia.filter((elemento) => {
          return elemento.pro_nombre.includes(nombre.toUpperCase());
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
    const ThNombre = document.getElementById(
      'ThNombre'
    ) as HTMLInputElement;
    ThNombre.style.color = '';
    inputElement.disabled = true;
    this.FirltroPor = '';
    this.TextoFiltro.patchValue('');
    this.FraccionarValores(
      this.DatosTemporalesBusqueda,
      this.ConstanteFraccion
    );
  }
}
